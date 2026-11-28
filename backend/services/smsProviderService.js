import crypto from 'crypto';
import { normalizeIndianMobile, maskPhoneNumber } from './communicationConsentService.js';
import { validateTemplateComplianceForChannel, renderTemplateContent } from './communicationTemplateService.js';

export function getSmsConfigStatus(configOverride = {}) {
  const provider = configOverride.provider || process.env.SMS_PROVIDER || 'msg91_dlt';
  const apiBaseUrl =
    configOverride.apiBaseUrl ||
    process.env.SMS_API_BASE_URL ||
    (provider === 'twilio_sms' ? 'https://api.twilio.com/2010-04-01' : 'https://control.msg91.com/api/v5/flow/');
  const apiKey =
    configOverride.apiKey ||
    (provider === 'twilio_sms' ? process.env.TWILIO_SMS_AUTH_TOKEN : process.env.SMS_API_KEY) ||
    '';
  const senderId =
    configOverride.senderId ||
    (provider === 'twilio_sms' ? process.env.TWILIO_SMS_FROM_NUMBER : process.env.SMS_SENDER_ID) ||
    '';
  const dltEntityId = configOverride.dltEntityId || process.env.SMS_DLT_PE_ID || '';
  const twilioSid = configOverride.twilioAccountSid || process.env.TWILIO_SMS_ACCOUNT_SID || '';
  const webhookSecret = configOverride.webhookSecret || process.env.SMS_WEBHOOK_SECRET || '';

  const missingFields = [];
  if (!apiKey) missingFields.push(provider === 'twilio_sms' ? 'TWILIO_SMS_AUTH_TOKEN' : 'SMS_API_KEY');
  if (!senderId) missingFields.push(provider === 'twilio_sms' ? 'TWILIO_SMS_FROM_NUMBER' : 'SMS_SENDER_ID');
  if (provider === 'twilio_sms' && !twilioSid) missingFields.push('TWILIO_SMS_ACCOUNT_SID');
  if (provider !== 'twilio_sms' && !dltEntityId) missingFields.push('SMS_DLT_PE_ID');

  const isIndiaDltReady = Boolean(apiKey && /^[A-Za-z0-9]{6}$/.test(senderId) && dltEntityId);
  const configured = provider === 'twilio_sms' ? Boolean(twilioSid && apiKey && senderId) : isIndiaDltReady;

  return {
    provider,
    apiBaseUrl,
    senderIdConfigured: Boolean(senderId),
    senderIdValidFormat: provider === 'twilio_sms' ? Boolean(senderId) : /^[A-Za-z0-9]{6}$/.test(senderId),
    dltEntityIdConfigured: Boolean(dltEntityId),
    webhookSecretConfigured: Boolean(webhookSecret),
    configured,
    missingFields,
    modeLabel: configured ? 'PRODUCTION_LIVE' : 'UNCONFIGURED',
    complianceStandard: 'TRAI_TCCCPR_2018_DLT',
    note: configured
      ? 'Indian SMS gateway & DLT Principal Entity configured.'
      : 'Configuration pending: requires authorized SMS gateway credentials, TRAI DLT PE ID, approved 6-char Sender ID, and approved Template IDs.',
  };
}

export function validateSmsWebhookSignature(rawBody, signatureHeader, secretOverride = '') {
  const secret = secretOverride || process.env.SMS_WEBHOOK_SECRET || '';
  if (!secret) {
    return { valid: false, reason: 'SMS_WEBHOOK_SECRET is not configured' };
  }
  if (!signatureHeader || typeof signatureHeader !== 'string') {
    return { valid: false, reason: 'Missing SMS webhook signature header' };
  }
  if (!rawBody || (typeof rawBody !== 'string' && !Buffer.isBuffer(rawBody))) {
    return { valid: false, reason: 'Raw webhook body required for verification' };
  }

  const normalizedIncoming = signatureHeader.startsWith('sha256=')
    ? signatureHeader.slice(7)
    : signatureHeader;
  const expectedHex = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  const inBuf = Buffer.from(normalizedIncoming, 'utf8');
  const exBuf = Buffer.from(expectedHex, 'utf8');
  if (inBuf.length !== exBuf.length) {
    return { valid: false, reason: 'SMS webhook signature length mismatch' };
  }

  const valid = crypto.timingSafeEqual(inBuf, exBuf);
  return {
    valid,
    reason: valid ? 'Valid SMS webhook signature' : 'SMS webhook HMAC-SHA256 mismatch',
  };
}

export function mapSmsProviderStatus(rawStatus) {
  const s = String(rawStatus || '').trim().toLowerCase();
  if (['accepted', 'queued', 'submitted', '101'].includes(s)) return 'ACCEPTED';
  if (['sent', 'dispatched', 'sending'].includes(s)) return 'SENT';
  if (['delivered', '1', 'delivrd', 'success'].includes(s)) return 'DELIVERED';
  if (['undelivered', 'undeliv', 'unreachable'].includes(s)) return 'UNDELIVERED';
  if (['rejected', 'rejectd', 'dlt_rejected', 'blocked', 'dnd', '3'].includes(s)) return 'REJECTED';
  if (['expired', 'expird'].includes(s)) return 'EXPIRED';
  return 'FAILED';
}

export async function sendSmsMessage(
  {
    toNumber,
    template,
    language = 'gu',
    templateParams = {},
    customText = '',
  },
  options = {}
) {
  const configOverride = options.configOverride || {};
  const config = getSmsConfigStatus(configOverride);
  const fetchImpl = options.fetchImpl || globalThis.fetch;

  const cleanMobile = normalizeIndianMobile(toNumber);
  if (!cleanMobile) {
    return {
      success: false,
      deliveryStatus: 'REJECTED',
      isPermanentFailure: true,
      retryEligible: false,
      failureCode: 'INVALID_SMS_MOBILE',
      failureReason: 'Recipient mobile number must be a valid 10-digit Indian number',
      provider: config.provider,
      providerMode: config.modeLabel,
    };
  }

  if (!config.configured) {
    return {
      success: false,
      deliveryStatus: 'PENDING_PROVIDER_CONFIG',
      isPermanentFailure: false,
      retryEligible: false,
      failureCode: 'SMS_GATEWAY_OR_DLT_UNCONFIGURED',
      failureReason: `SMS gateway / Indian DLT registration incomplete. Missing: ${config.missingFields.join(', ')}`,
      provider: config.provider,
      providerMode: 'UNCONFIGURED',
      recipientMasked: maskPhoneNumber(cleanMobile),
      missingFields: config.missingFields,
    };
  }

  const dltValidation = validateTemplateComplianceForChannel(template, 'sms', language, {
    dltEntityId: configOverride.dltEntityId || process.env.SMS_DLT_PE_ID,
    senderId: configOverride.senderId || process.env.SMS_SENDER_ID,
    dltTemplateId: configOverride.dltTemplateId || template?.smsConfig?.dltTemplateId,
    allowSandboxTemplateOverride: options.allowSandboxTemplateOverride,
  });

  if (!dltValidation.valid && config.provider !== 'twilio_sms') {
    return {
      success: false,
      deliveryStatus: 'SKIPPED_UNAPPROVED_TEMPLATE',
      isPermanentFailure: true,
      retryEligible: false,
      failureCode: dltValidation.reasonCode,
      failureReason: dltValidation.message,
      provider: config.provider,
      providerMode: options.providerMode || config.modeLabel,
      recipientMasked: maskPhoneNumber(cleanMobile),
    };
  }

  const rendered = customText || renderTemplateContent(template, language, templateParams).body;
  const senderId = configOverride.senderId || process.env.SMS_SENDER_ID || process.env.TWILIO_SMS_FROM_NUMBER;
  const apiKey = configOverride.apiKey || process.env.SMS_API_KEY || process.env.TWILIO_SMS_AUTH_TOKEN;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutMs || 8000);
    let response;

    if (config.provider === 'twilio_sms') {
      const accountSid = configOverride.twilioAccountSid || process.env.TWILIO_SMS_ACCOUNT_SID;
      const endpoint = `${config.apiBaseUrl}/Accounts/${accountSid}/Messages.json`;
      const formBody = new URLSearchParams({
        To: `+91${cleanMobile}`,
        From: senderId,
        Body: rendered.slice(0, 640),
      });
      if (process.env.SMS_WEBHOOK_CALLBACK_URL) {
        formBody.append('StatusCallback', process.env.SMS_WEBHOOK_CALLBACK_URL);
      }

      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${Buffer.from(`${accountSid}:${apiKey}`).toString('base64')}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: formBody.toString(),
        signal: controller.signal,
      });
    } else {
      
      const payload = {
        flow_id: dltValidation.dltTemplateId,
        DLT_TE_ID: dltValidation.dltTemplateId,
        PE_ID: dltValidation.dltEntityId,
        sender: dltValidation.senderId,
        mobiles: `91${cleanMobile}`,
        message: rendered,
        unicode: language === 'en' ? 0 : 1,
        variables: templateParams,
      };

      response = await fetchImpl(config.apiBaseUrl, {
        method: 'POST',
        headers: {
          Authkey: apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    }

    clearTimeout(timer);
    const data = await response.json().catch(() => ({}));
    const providerMessageId = data.request_id || data.sid || data.message_id || '';

    if (response.ok && (data.type === 'success' || data.sid || providerMessageId)) {
      return {
        success: true,
        
        deliveryStatus: 'ACCEPTED',
        provider: config.provider,
        providerMode: options.providerMode || config.modeLabel,
        providerMessageId: String(providerMessageId || ''),
        recipientMasked: maskPhoneNumber(cleanMobile),
        templateReferenceId: dltValidation.dltTemplateId || '',
        dltMetadata: {
          peIdConfigured: Boolean(dltValidation.dltEntityId),
          senderId: dltValidation.senderId || '',
          dltTemplateId: dltValidation.dltTemplateId || '',
          classification: dltValidation.classification || 'service_implicit',
        },
      };
    }

    const isRateLimit = response.status === 429;
    const isPermanent =
      !isRateLimit &&
      (response.status === 400 || response.status === 401 || response.status === 403 || String(data.code || '').includes('DLT'));

    return {
      success: false,
      deliveryStatus: isPermanent ? 'REJECTED' : 'FAILED',
      isPermanentFailure: isPermanent,
      retryEligible: !isPermanent,
      retryAfterSeconds: isRateLimit ? Number(response.headers?.get?.('retry-after')) || 60 : undefined,
      failureCode: String(data.code || `SMS_${response.status}`),
      failureReason: data.message || `SMS provider returned HTTP ${response.status}`,
      provider: config.provider,
      providerMode: options.providerMode || config.modeLabel,
      recipientMasked: maskPhoneNumber(cleanMobile),
    };
  } catch (err) {
    return {
      success: false,
      deliveryStatus: 'FAILED',
      isPermanentFailure: false,
      retryEligible: true,
      failureCode: err.name === 'AbortError' ? 'SMS_TIMEOUT' : 'SMS_NETWORK_ERROR',
      failureReason: err.message || 'Network failure contacting SMS gateway',
      provider: config.provider,
      providerMode: options.providerMode || config.modeLabel,
      recipientMasked: maskPhoneNumber(cleanMobile),
    };
  }
}

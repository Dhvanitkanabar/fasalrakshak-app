import crypto from 'crypto';
import { toWhatsAppE164Digits, maskPhoneNumber } from './communicationConsentService.js';
import { validateTemplateComplianceForChannel, renderTemplateContent } from './communicationTemplateService.js';
import { fetchHyperlocalWeather } from './cropRiskEngine.js';
import { getLatestMarketPrices } from './marketDataService.js';
import { evaluateAllSchemesForFarmer } from './schemeEligibilityEngine.js';
import StorageInventory from '../models/StorageInventory.js';
import Kisan from '../models/Kisan.js';

export function getWhatsAppConfigStatus(configOverride = {}) {
  const apiVersion = configOverride.apiVersion || process.env.META_WA_API_VERSION || 'v23.0';
  const phoneNumberId = configOverride.phoneNumberId || process.env.META_WA_PHONE_NUMBER_ID || '';
  const businessAccountId = configOverride.businessAccountId || process.env.META_WA_BUSINESS_ACCOUNT_ID || '';
  const accessToken = configOverride.accessToken || process.env.META_WA_ACCESS_TOKEN || '';
  const appSecret = configOverride.appSecret || process.env.META_WA_APP_SECRET || '';
  const webhookVerifyToken = configOverride.webhookVerifyToken || process.env.META_WA_WEBHOOK_VERIFY_TOKEN || '';
  const sandboxMode =
    configOverride.sandboxMode !== undefined
      ? Boolean(configOverride.sandboxMode)
      : process.env.META_WA_SANDBOX_MODE === 'true';

  const missingFields = [];
  if (!phoneNumberId) missingFields.push('META_WA_PHONE_NUMBER_ID');
  if (!accessToken) missingFields.push('META_WA_ACCESS_TOKEN');
  if (!appSecret) missingFields.push('META_WA_APP_SECRET');
  if (!webhookVerifyToken) missingFields.push('META_WA_WEBHOOK_VERIFY_TOKEN');

  const canSend = Boolean(phoneNumberId && accessToken);
  const webhookVerifiedConfigured = Boolean(appSecret && webhookVerifyToken);

  return {
    provider: 'meta_whatsapp_cloud',
    apiVersion,
    configured: canSend,
    webhookConfigured: webhookVerifiedConfigured,
    sandboxMode,
    hasBusinessAccountId: Boolean(businessAccountId),
    missingFields,
    modeLabel: canSend ? (sandboxMode ? 'SANDBOX_TEST' : 'PRODUCTION_LIVE') : 'UNCONFIGURED',
    note: canSend
      ? 'Meta WhatsApp Business Cloud API configured.'
      : 'Awaiting official Meta WhatsApp Business Platform credentials in environment variables.',
  };
}

export function verifyMetaWebhookChallenge(query = {}, verifyTokenOverride = '') {
  const mode = query['hub.mode'];
  const token = query['hub.verify_token'];
  const challenge = query['hub.challenge'];

  const expectedToken = verifyTokenOverride || process.env.META_WA_WEBHOOK_VERIFY_TOKEN || '';
  if (!expectedToken) {
    return { valid: false, status: 503, error: 'META_WA_WEBHOOK_VERIFY_TOKEN not configured' };
  }

  if (mode === 'subscribe' && token && challenge) {
    const tokenBuf = Buffer.from(String(token));
    const expectedBuf = Buffer.from(String(expectedToken));
    if (tokenBuf.length === expectedBuf.length && crypto.timingSafeEqual(tokenBuf, expectedBuf)) {
      return { valid: true, status: 200, challenge: String(challenge) };
    }
  }

  return { valid: false, status: 403, error: 'Invalid Meta webhook verify token or mode' };
}

export function validateMetaWebhookSignature(rawBody, signatureHeader, appSecretOverride = '') {
  const appSecret = appSecretOverride || process.env.META_WA_APP_SECRET || '';
  if (!appSecret) {
    return { valid: false, reason: 'META_WA_APP_SECRET is not configured on server' };
  }
  if (!signatureHeader || typeof signatureHeader !== 'string' || !signatureHeader.startsWith('sha256=')) {
    return { valid: false, reason: 'Missing or malformed X-Hub-Signature-256 header' };
  }
  if (!rawBody || (typeof rawBody !== 'string' && !Buffer.isBuffer(rawBody))) {
    return { valid: false, reason: 'Raw request body required for HMAC-SHA256 verification' };
  }

  const expectedSig = `sha256=${crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex')}`;
  const incomingBuf = Buffer.from(signatureHeader, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');

  if (incomingBuf.length !== expectedBuf.length) {
    return { valid: false, reason: 'Signature length mismatch' };
  }

  const valid = crypto.timingSafeEqual(incomingBuf, expectedBuf);
  return {
    valid,
    reason: valid ? 'Valid X-Hub-Signature-256' : 'HMAC-SHA256 signature mismatch',
  };
}

export async function sendWhatsAppMessage(
  {
    toNumber,
    template,
    language = 'gu',
    templateParams = {},
    sessionText = '',
    within24HourWindow = false,
  },
  options = {}
) {
  const configOverride = options.configOverride || {};
  const config = getWhatsAppConfigStatus(configOverride);
  const fetchImpl = options.fetchImpl || globalThis.fetch;

  const recipientDigits = toWhatsAppE164Digits(toNumber);
  if (!recipientDigits) {
    return {
      success: false,
      deliveryStatus: 'REJECTED',
      isPermanentFailure: true,
      retryEligible: false,
      failureCode: 'INVALID_WHATSAPP_RECIPIENT',
      failureReason: 'Recipient number is not a valid 10-digit Indian mobile number',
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
      failureCode: 'META_WA_UNCONFIGURED',
      failureReason: `Meta WhatsApp Cloud API credentials missing: ${config.missingFields.join(', ')}`,
      provider: config.provider,
      providerMode: 'UNCONFIGURED',
      recipientMasked: maskPhoneNumber(toNumber),
      missingFields: config.missingFields,
    };
  }

  let payload;
  let templateCompliance = null;

  if (!within24HourWindow) {
    templateCompliance = validateTemplateComplianceForChannel(template, 'whatsapp', language, {
      within24HourWindow: false,
      allowSandboxTemplateOverride: options.allowSandboxTemplateOverride,
    });
    if (!templateCompliance.valid) {
      return {
        success: false,
        deliveryStatus: 'SKIPPED_UNAPPROVED_TEMPLATE',
        isPermanentFailure: true,
        retryEligible: false,
        failureCode: templateCompliance.reasonCode,
        failureReason: templateCompliance.message,
        provider: config.provider,
        providerMode: options.providerMode || config.modeLabel,
        recipientMasked: maskPhoneNumber(toNumber),
      };
    }

    const bodyParameters = (template.placeholders || []).map((key) => ({
      type: 'text',
      text: String(templateParams[key] !== undefined ? templateParams[key] : '—').slice(0, 240),
    }));

    payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: recipientDigits,
      type: 'template',
      template: {
        name: templateCompliance.templateName,
        language: {
          code: templateCompliance.languageCode,
        },
        ...(bodyParameters.length > 0
          ? {
              components: [
                {
                  type: 'body',
                  parameters: bodyParameters,
                },
              ],
            }
          : {}),
      },
    };
  } else {
    const renderedText = sessionText || renderTemplateContent(template, language, templateParams).body;
    payload = {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: recipientDigits,
      type: 'text',
      text: {
        preview_url: false,
        body: renderedText.slice(0, 4096),
      },
    };
  }

  const phoneNumberId = configOverride.phoneNumberId || process.env.META_WA_PHONE_NUMBER_ID;
  const accessToken = configOverride.accessToken || process.env.META_WA_ACCESS_TOKEN;
  const endpoint = `https://graph.facebook.com/${config.apiVersion}/${phoneNumberId}/messages`;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeoutMs || 8000);
    const response = await fetchImpl(endpoint, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    clearTimeout(timer);

    const data = await response.json().catch(() => ({}));

    if (response.ok && Array.isArray(data.messages) && data.messages[0]?.id) {
      return {
        success: true,
        
        deliveryStatus: 'ACCEPTED',
        provider: config.provider,
        providerMode: options.providerMode || config.modeLabel,
        providerMessageId: data.messages[0].id,
        recipientMasked: maskPhoneNumber(toNumber),
        templateReferenceId: templateCompliance?.templateName || '',
        whatsappMetadata: {
          templateCategory: template?.metaTemplateCategory || 'UTILITY',
          withinCustomerServiceWindow: Boolean(within24HourWindow),
          approvalStatus: templateCompliance?.approvalStatus || 'SESSION_MESSAGE',
        },
      };
    }

    const errCode = String(data?.error?.code || response.status);
    const errMsg = data?.error?.message || `Meta Graph API returned HTTP ${response.status}`;
    const isRateLimit = response.status === 429 || errCode === '130429' || errCode === '80007';
    const isPermanent =
      !isRateLimit &&
      (response.status === 400 ||
        response.status === 401 ||
        response.status === 403 ||
        ['131026', '131030', '132000', '132001', '131051'].includes(errCode));

    return {
      success: false,
      deliveryStatus: isPermanent ? 'REJECTED' : 'FAILED',
      isPermanentFailure: isPermanent,
      retryEligible: !isPermanent,
      retryAfterSeconds: isRateLimit ? Number(response.headers?.get?.('retry-after')) || 60 : undefined,
      failureCode: `META_${errCode}`,
      failureReason: errMsg,
      provider: config.provider,
      providerMode: options.providerMode || config.modeLabel,
      recipientMasked: maskPhoneNumber(toNumber),
    };
  } catch (err) {
    return {
      success: false,
      deliveryStatus: 'FAILED',
      isPermanentFailure: false,
      retryEligible: true,
      failureCode: err.name === 'AbortError' ? 'WHATSAPP_TIMEOUT' : 'WHATSAPP_NETWORK_ERROR',
      failureReason: err.message || 'Network failure contacting Meta WhatsApp Cloud API',
      provider: config.provider,
      providerMode: options.providerMode || config.modeLabel,
      recipientMasked: maskPhoneNumber(toNumber),
    };
  }
}

export function parseMetaWebhookPayload(payload = {}) {
  const statusUpdates = [];
  const inboundMessages = [];

  const entries = Array.isArray(payload.entry) ? payload.entry : [];
  for (const entry of entries) {
    const changes = Array.isArray(entry.changes) ? entry.changes : [];
    for (const change of changes) {
      const value = change.value || {};
      if (Array.isArray(value.statuses)) {
        for (const st of value.statuses) {
          const errObj = Array.isArray(st.errors) && st.errors[0] ? st.errors[0] : null;
          const mappedMap = {
            sent: 'SENT',
            delivered: 'DELIVERED',
            read: 'READ',
            failed: 'FAILED',
          };
          const rawStatus = String(st.status || '').toLowerCase();
          statusUpdates.push({
            providerMessageId: st.id || '',
            recipientWaId: st.recipient_id || '',
            rawStatus,
            mappedStatus: mappedMap[rawStatus] || 'FAILED',
            timestamp: st.timestamp ? new Date(Number(st.timestamp) * 1000) : new Date(),
            webhookEventId: `wa_${st.id}_${rawStatus}_${st.timestamp || '0'}`,
            failureCode: errObj ? String(errObj.code || '') : '',
            failureReason: errObj ? errObj.title || errObj.message || '' : '',
            isPermanentFailure: errObj ? ['131026', '131030', '132001'].includes(String(errObj.code)) : false,
          });
        }
      }

      if (Array.isArray(value.messages)) {
        for (const msg of value.messages) {
          inboundMessages.push({
            messageId: msg.id || '',
            from: msg.from || '',
            type: msg.type || 'text',
            text:
              msg.text?.body ||
              msg.interactive?.button_reply?.title ||
              msg.interactive?.list_reply?.title ||
              msg.button?.text ||
              '',
            interactiveId:
              msg.interactive?.button_reply?.id || msg.interactive?.list_reply?.id || '',
            timestamp: msg.timestamp ? new Date(Number(msg.timestamp) * 1000) : new Date(),
          });
        }
      }
    }
  }

  return { statusUpdates, inboundMessages };
}

export async function buildInteractiveWhatsAppReply({ fromPhone, queryText, languageOverride }) {
  const cleanDigits = String(fromPhone || '').replace(/^\+?91/, '').replace(/\D/g, '').slice(-10);
  const kisan = cleanDigits ? await Kisan.findOne({ mobile: cleanDigits }).lean() : null;
  const lang = languageOverride || kisan?.preferredLanguage || 'gu';
  const lower = String(queryText || '').toLowerCase();

  if (/\b(stop|unsubscribe|optout|opt-out|બંધ|बंद)\b/i.test(lower)) {
    const msgs = {
      en: 'You have requested opt-out. External alerts on this channel will be paused immediately. You can re-enable alerts anytime in KisanDost Communication Preferences.',
      hi: 'आपने संदेश बंद करने का अनुरोध किया है। इस चैनल पर बाहरी अलर्ट तुरंत रोक दिए गए हैं।',
      gu: 'તમે મેસેજ બંધ કરવાની વિનંતી કરી છે. આ ચેનલ પરના બાહ્ય એલર્ટ તાત્કાલિક બંધ કરવામાં આવ્યા છે.',
    };
    return { intent: 'opt_out', text: msgs[lang] || msgs.en, kisanId: kisan?._id || null };
  }

  if (/(mandi|price|bhav|rate|બજાર|ભાવ|મંડી|मंडी|भाव)/i.test(lower)) {
    let commodity = 'cotton';
    if (/(groundnut|મગફળી|मूंगफली)/i.test(lower)) commodity = 'groundnut';
    else if (/(cumin|jeera|જીરું|જીરૂ|जीरा)/i.test(lower)) commodity = 'cumin';
    else if (/(wheat|ઘઉં|गेहूं)/i.test(lower)) commodity = 'wheat';

    const priceRes = await getLatestMarketPrices({ commodity, district: kisan?.district });
    const top = priceRes?.prices?.[0];
    if (top) {
      const msgs = {
        en: `Latest available ${top.commodityName} rate at ${top.mandiName}: Modal ₹${top.modalPrice}/q (${top.freshnessStatus}, dated ${top.marketDate}). Open KisanDost Market Intelligence to compare transport & net return. Future prices are not guaranteed.`,
        hi: `${top.mandiName} मंडी में ${top.commodityNameHi || top.commodityName} का नवीनतम उपलब्ध भाव: ₹${top.modalPrice}/क्विंटल (स्थिति: ${top.freshnessStatus}, दिनांक ${top.marketDate})। किसान दोस्त ऐप में शुद्ध लाभ जांचें।`,
        gu: `${top.mandiName} યાર્ડમાં ${top.commodityNameGu || top.commodityName} નો છેલ્લો ઉપલબ્ધ ભાવ: ₹${top.modalPrice}/ક્વિન્ટલ (${top.freshnessStatus}, તારીખ ${top.marketDate}). કિસાન દોસ્ત એપમાં પરિવહન ખર્ચ અને ચોખ્ખી ઉપજ સરખાવો.`,
      };
      return { intent: 'mandi_price', text: msgs[lang] || msgs.en, deepLink: 'MarketDashboard', kisanId: kisan?._id || null };
    }
  }

  if (/(weather|rain|wind|હવામાન|વરસાદ|मौसम|बारिश)/i.test(lower)) {
    const w = await fetchHyperlocalWeather(kisan?.district || 'ahmedabad');
    if (w?.isAvailable && w?.current) {
      const msgs = {
        en: `Current weather for ${kisan?.district || 'Gujarat'}: Temp ${w.current.temperature}°C, Humidity ${w.current.humidity}%, Wind ${w.current.windSpeed} km/h. Open Weather Screen in KisanDost for 7-day spray suitability.`,
        hi: `${kisan?.district || 'गुजरात'} का वर्तमान मौसम: तापमान ${w.current.temperature}°C, नमी ${w.current.humidity}%, हवा ${w.current.windSpeed} km/h। छिड़काव सलाह के लिए किसान दोस्त खोलें।`,
        gu: `${kisan?.district || 'ગુજરાત'} નું વર્તમાન હવામાન: તાપમાન ${w.current.temperature}°C, ભેજ ${w.current.humidity}%, પવન ${w.current.windSpeed} km/h. દવા છંટકાવ સલાહ માટે કિસાન દોસ્ત ખોલો.`,
      };
      return { intent: 'weather', text: msgs[lang] || msgs.en, deepLink: 'Weather', kisanId: kisan?._id || null };
    }
  }

  if (/(scheme|yojana|subsidy|pm-kisan|યોજના|સબસિડી|योजना|सब्सिडी)/i.test(lower)) {
    const schemes = evaluateAllSchemesForFarmer(kisan || { state: 'Gujarat' }).slice(0, 2);
    const names = schemes.map((s) => s.schemeName).join(', ');
    const msgs = {
      en: `Relevant agricultural schemes (guidance only, not official approval): ${names}. Open Government Schemes in KisanDost for documents & portal links.`,
      hi: `प्रमुख कृषि योजनाएं (केवल मार्गदर्शन): ${names}। दस्तावेज़ सूची और पोर्टल लिंक के लिए किसान दोस्त ऐप खोलें।`,
      gu: `ઉપયોગી ખેડૂત યોજનાઓ (માત્ર માર્ગદર્શન): ${names}. દસ્તાવેજો અને પોર્ટલ લિંક માટે કિસાન દોસ્ત એપ ખોલો.`,
    };
    return { intent: 'scheme', text: msgs[lang] || msgs.en, deepLink: 'GovernmentSchemes', kisanId: kisan?._id || null };
  }

  if (/(storage|warehouse|godown|ભેજ|સંગ્રહ|ગોદામ|गोदाम|भंडारण)/i.test(lower) && kisan?._id) {
    const lots = await StorageInventory.find({ kisanId: kisan._id, status: { $ne: 'COMPLETELY_DISPATCHED' } }).lean();
    const totalQtl = lots.reduce((s, l) => s + (l.availableQuantityQuintals || 0), 0);
    const msgs = {
      en: `You have ${lots.length} active storage lot(s) totaling ${totalQtl} Qtl in KisanDost. Open Storage & Logistics Hub to check moisture safety limits or record dispatch.`,
      hi: `किसान दोस्त में आपके ${lots.length} सक्रिय भंडारित लॉट (कुल ${totalQtl} क्विंटल) दर्ज हैं। नमी सलाह और निकासी के लिए ऐप खोलें।`,
      gu: `કિસાન દોસ્તમાં તમારા ${lots.length} સક્રિય સંગ્રહ લોટ (કુલ ${totalQtl} ક્વિન્ટલ) નોંધાયેલા છે. ભેજ સલાહ અને નિકાસ માટે એપ ખોલો.`,
    };
    return { intent: 'storage', text: msgs[lang] || msgs.en, deepLink: 'StorageLogisticsDashboard', kisanId: kisan._id };
  }

  const fallback = {
    en: 'Namaste from KisanDost! Reply with "MANDI", "WEATHER", "SCHEME", or "STORAGE" for verified updates, or open the KisanDost app for crop scans and KVK advisories (Helpline: 1800-180-1551).',
    hi: 'किसान दोस्त की ओर से नमस्ते! ताज़ा जानकारी के लिए "मंडी भाव", "मौसम", "योजना" या "भंडारण" लिखें, या किसान दोस्त ऐप खोलें (किसान हेल्पलाइन: 1800-180-1551)।',
    gu: 'કિસાન દોસ્ત તરફથી નમસ્તે! માહિતી માટે "બજાર ભાવ", "હવામાન", "યોજના" અથવા "સંગ્રહ" લખીને મોકલો, અથવા કિસાન દોસ્ત એપ ખોલો (હેલ્પલાઇન: 1800-180-1551).',
  };
  return { intent: 'menu', text: fallback[lang] || fallback.en, deepLink: 'Home', kisanId: kisan?._id || null };
}

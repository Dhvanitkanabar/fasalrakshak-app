import NotificationEvent from '../models/NotificationEvent.js';
import NotificationDelivery from '../models/NotificationDelivery.js';
import VoiceCallSession from '../models/VoiceCallSession.js';
import {
  verifyMetaWebhookChallenge,
  validateMetaWebhookSignature,
  parseMetaWebhookPayload,
  buildInteractiveWhatsAppReply,
} from '../services/whatsappProviderService.js';
import {
  validateSmsWebhookSignature,
  mapSmsProviderStatus,
} from '../services/smsProviderService.js';
import {
  validateVoiceWebhookSignature,
  mapVoiceCallStatus,
  buildVoiceTwimlResponse,
} from '../services/voiceProviderService.js';
import { reconcileDeliveryWebhook } from '../services/deliveryTrackingService.js';
import { evaluateAndTriggerSmsFallback } from '../services/notificationOrchestrator.js';
import { handleFailedDeliveryRetryPolicy } from '../services/notificationRetryService.js';
import { revokeConsent } from '../services/communicationConsentService.js';

export function handleWhatsAppVerifyChallenge(req, res) {
  const result = verifyMetaWebhookChallenge(req.query);
  if (result.valid) {
    return res.status(200).send(result.challenge);
  }
  return res.status(result.status || 403).json({ success: false, message: result.error });
}

export async function handleWhatsAppWebhook(req, res) {
  try {
    const signature = req.headers['x-hub-signature-256'];
    const rawBody = req.rawBody || (typeof req.body === 'string' ? req.body : JSON.stringify(req.body || {}));
    const sigCheck = validateMetaWebhookSignature(rawBody, signature);

    if (!sigCheck.valid) {
      return res.status(401).json({
        success: false,
        code: 'INVALID_WEBHOOK_SIGNATURE',
        message: sigCheck.reason,
      });
    }

    const { statusUpdates, inboundMessages } = parseMetaWebhookPayload(req.body || {});
    const processedStatuses = [];
    const inboundReplies = [];

    for (const st of statusUpdates) {
      const outcome = await reconcileDeliveryWebhook({
        providerMessageId: st.providerMessageId,
        webhookEventId: st.webhookEventId,
        mappedStatus: st.mappedStatus,
        rawStatus: st.rawStatus,
        failureCode: st.failureCode,
        failureReason: st.failureReason,
        isPermanentFailure: st.isPermanentFailure,
        timestamp: st.timestamp,
      });

      let fallbackResult = null;
      if (outcome.shouldConsiderFallback && outcome.delivery && outcome.parentEvent) {
        const retryDecision = await handleFailedDeliveryRetryPolicy(outcome.delivery, {
          failureCode: st.failureCode,
          failureReason: st.failureReason,
          isPermanentFailure: st.isPermanentFailure,
        });
        if (retryDecision.fallbackEligible) {
          fallbackResult = await evaluateAndTriggerSmsFallback(outcome.delivery, outcome.parentEvent);
        }
      }

      processedStatuses.push({
        providerMessageId: st.providerMessageId,
        duplicate: outcome.duplicate,
        mappedStatus: st.mappedStatus,
        fallbackTriggered: Boolean(fallbackResult?.triggered),
      });
    }

    for (const msg of inboundMessages) {
      const reply = await buildInteractiveWhatsAppReply({
        fromPhone: msg.from,
        queryText: msg.text,
      });

      let optOutRevoked = false;
      if (reply.intent === 'opt_out' && reply.kisanId) {
        try {
          await revokeConsent(reply.kisanId, {
            channel: 'whatsapp',
            revocationSource: 'whatsapp_stop_keyword',
            reason: `Farmer sent opt-out keyword (${msg.text}) via WhatsApp`,
          });
          optOutRevoked = true;
        } catch (_revErr) {
          
        }
      }

      inboundReplies.push({
        inboundMessageId: msg.messageId,
        intent: reply.intent,
        optOutRevoked,
        deepLink: reply.deepLink || 'Home',
        previewText: reply.text,
      });
    }

    res.status(200).json({
      success: true,
      status: 'EVENT_RECEIVED',
      processedStatuses,
      inboundReplies,
    });
  } catch (error) {
    console.error('WhatsApp webhook error:', error.message);
    res.status(500).json({ success: false, message: 'Webhook processing failure' });
  }
}

export async function handleSmsStatusWebhook(req, res) {
  try {
    const signature = req.headers['x-sms-signature'] || req.headers['x-webhook-signature'];
    const rawBody = req.rawBody || JSON.stringify(req.body || {});
    const sigCheck = validateSmsWebhookSignature(rawBody, signature);

    if (!sigCheck.valid) {
      return res.status(401).json({
        success: false,
        code: 'INVALID_WEBHOOK_SIGNATURE',
        message: sigCheck.reason,
      });
    }

    const body = req.body || {};
    const providerMessageId = String(body.requestId || body.MessageSid || body.messageId || '');
    const rawStatus = body.status || body.MessageStatus || body.dlrStatus || 'failed';
    const mappedStatus = mapSmsProviderStatus(rawStatus);
    const webhookEventId = body.eventId || `sms_${providerMessageId}_${rawStatus}_${body.deliveryTime || ''}`;

    const outcome = await reconcileDeliveryWebhook({
      providerMessageId,
      webhookEventId,
      mappedStatus,
      rawStatus: String(rawStatus),
      failureCode: String(body.errorCode || body.ErrorCode || ''),
      failureReason: String(body.failureReason || ''),
      isPermanentFailure: ['REJECTED', 'EXPIRED'].includes(mappedStatus),
      timestamp: body.deliveryTime ? new Date(body.deliveryTime) : new Date(),
    });

    res.status(200).json({
      success: true,
      duplicate: Boolean(outcome.duplicate),
      found: Boolean(outcome.found),
      mappedStatus,
    });
  } catch (error) {
    console.error('SMS webhook error:', error.message);
    res.status(500).json({ success: false, message: 'SMS webhook processing failure' });
  }
}

export async function handleVoiceStatusWebhook(req, res) {
  try {
    const provider = process.env.VOICE_PROVIDER || 'exotel_voice';
    const signature = req.headers['x-twilio-signature'] || req.headers['x-voice-signature'] || req.headers['x-webhook-signature'];
    const rawBody = req.rawBody || JSON.stringify(req.body || {});
    const fullUrl = `${req.protocol}://${req.get('host') || 'localhost'}${req.originalUrl}`;

    const sigCheck = validateVoiceWebhookSignature({
      provider,
      rawBody,
      signatureHeader: signature,
      fullUrl,
      formParams: req.body || {},
    });

    if (!sigCheck.valid) {
      return res.status(401).json({
        success: false,
        code: 'INVALID_WEBHOOK_SIGNATURE',
        message: sigCheck.reason,
      });
    }

    const body = req.body || {};
    const callSid = String(body.CallSid || body.Sid || '');
    const rawStatus = body.CallStatus || body.Status || 'completed';
    const mappedCallStatus = mapVoiceCallStatus(rawStatus);

    if (callSid) {
      const session = await VoiceCallSession.findOne({ providerCallSid: callSid });
      if (session) {
        session.status = mappedCallStatus;
        if (['COMPLETED', 'FAILED', 'NO_ANSWER', 'BUSY', 'CANCELED'].includes(mappedCallStatus)) {
          session.endedAt = new Date();
          session.durationSeconds = Number(body.CallDuration || body.Duration || session.durationSeconds || 0);
        }
        await session.save();
      }

      const mappedDeliveryStatus =
        mappedCallStatus === 'COMPLETED'
          ? 'DELIVERED'
          : ['INITIATED', 'RINGING', 'IN_PROGRESS'].includes(mappedCallStatus)
          ? 'SENT'
          : 'FAILED';

      await reconcileDeliveryWebhook({
        providerMessageId: callSid,
        webhookEventId: `voice_${callSid}_${rawStatus}_${body.Timestamp || ''}`,
        mappedStatus: mappedDeliveryStatus,
        rawStatus: String(rawStatus),
      });
    }

    res.status(200).json({
      success: true,
      callSid,
      mappedCallStatus,
    });
  } catch (error) {
    console.error('Voice status webhook error:', error.message);
    res.status(500).json({ success: false, message: 'Voice webhook failure' });
  }
}

export async function handleVoiceInteractWebhook(req, res) {
  try {
    const provider = process.env.VOICE_PROVIDER || 'exotel_voice';
    const signature = req.headers['x-twilio-signature'] || req.headers['x-voice-signature'] || req.headers['x-webhook-signature'];
    const rawBody = req.rawBody || JSON.stringify(req.body || {});
    const fullUrl = `${req.protocol}://${req.get('host') || 'localhost'}${req.originalUrl}`;

    const sigCheck = validateVoiceWebhookSignature({
      provider,
      rawBody,
      signatureHeader: signature,
      fullUrl,
      formParams: req.body || {},
    });

    if (!sigCheck.valid) {
      return res.status(401).json({
        success: false,
        code: 'INVALID_WEBHOOK_SIGNATURE',
        message: sigCheck.reason,
      });
    }

    const lang = ['gu', 'hi', 'en'].includes(req.body?.language) ? req.body.language : 'gu';
    const twiml = buildVoiceTwimlResponse({
      text:
        lang === 'gu'
          ? 'કિસાન દોસ્ત કૃષિ વૉઇસ સેવામાં આપનું સ્વાગત છે. કૃપા કરીને બજાર ભાવ માટે 1 અને હવામાન માટે 2 દબાવો.'
          : lang === 'hi'
          ? 'किसान दोस्त वॉयस सेवा में आपका स्वागत है। मंडी भाव के लिए 1 और मौसम के लिए 2 दबाएं।'
          : 'Welcome to KisanDost Voice Assistant. Press 1 for Mandi Prices or 2 for Weather.',
      language: lang,
    });

    res.setHeader('Content-Type', 'text/xml');
    res.status(200).send(twiml);
  } catch (error) {
    res.status(500).json({ success: false, message: 'Voice IVR handler failed' });
  }
}

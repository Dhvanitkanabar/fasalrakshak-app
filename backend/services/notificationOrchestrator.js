import Kisan from '../models/Kisan.js';
import NotificationEvent from '../models/NotificationEvent.js';
import NotificationDelivery from '../models/NotificationDelivery.js';
import {
  getOrInitializePreferences,
  checkChannelEligibility,
  maskPhoneNumber,
} from './communicationConsentService.js';
import { getTemplateByKey, renderTemplateContent } from './communicationTemplateService.js';
import { sendWhatsAppMessage } from './whatsappProviderService.js';
import { sendSmsMessage } from './smsProviderService.js';
import { initiateOutboundVoiceCall } from './voiceProviderService.js';
import {
  createDeliveryRecord,
  recordProviderDispatchResult,
} from './deliveryTrackingService.js';
import { handleFailedDeliveryRetryPolicy } from './notificationRetryService.js';

export function isWithinQuietHours(quietHours = {}, referenceDate = new Date()) {
  if (!quietHours || !quietHours.enabled) return false;
  const startStr = quietHours.start || '21:00';
  const endStr = quietHours.end || '07:00';

  const [sh, sm] = startStr.split(':').map(Number);
  const [eh, em] = endStr.split(':').map(Number);
  if ([sh, sm, eh, em].some((n) => Number.isNaN(n))) return false;

  const startMin = sh * 60 + sm;
  const endMin = eh * 60 + em;

  const utcMinutes = referenceDate.getUTCHours() * 60 + referenceDate.getUTCMinutes();
  const istMinutes = (utcMinutes + 330) % (24 * 60);

  if (startMin === endMin) return false;
  if (startMin < endMin) {
    return istMinutes >= startMin && istMinutes < endMin;
  }
  
  return istMinutes >= startMin || istMinutes < endMin;
}

function isEmergencyOverridePermitted(event, pref) {
  if (!event || event.severity !== 'CRITICAL' || !pref?.emergencyCommunication) return false;
  const em = pref.emergencyCommunication;
  if (event.category === 'weatherAlerts' && em.criticalWeatherOverride) return true;
  if (event.category === 'pestDiseaseAlerts' && em.criticalCropOutbreakOverride) return true;
  if (event.category === 'storageAlerts' && em.criticalStorageHazardOverride) return true;
  return false;
}

export async function evaluateAndTriggerSmsFallback(failedDeliveryDoc, eventDoc, options = {}) {
  if (!failedDeliveryDoc || !eventDoc) {
    return { triggered: false, reason: 'Missing delivery or event document' };
  }

  if (failedDeliveryDoc.channel === 'sms') {
    return { triggered: false, reason: 'Delivery is already on SMS channel' };
  }
  if (failedDeliveryDoc.fallbackTriggered || failedDeliveryDoc.fallbackDeliveryId) {
    return { triggered: false, reason: 'Fallback already triggered for this delivery' };
  }

  const alreadyDelivered = await NotificationDelivery.findOne({
    notificationEventId: eventDoc._id,
    channel: { $in: ['whatsapp', 'sms', 'voice'] },
    deliveryStatus: { $in: ['DELIVERED', 'READ'] },
  }).lean();
  if (alreadyDelivered) {
    return { triggered: false, reason: 'Notification already delivered on another channel' };
  }

  const existingSms = await NotificationDelivery.findOne({
    notificationEventId: eventDoc._id,
    channel: 'sms',
    deliveryStatus: { $nin: ['FAILED', 'UNDELIVERED'] },
  }).lean();
  if (existingSms) {
    return { triggered: false, reason: 'SMS delivery already exists for this notification event' };
  }

  const smsEligibility = await checkChannelEligibility(eventDoc.kisanId, {
    channel: 'sms',
    category: eventDoc.category,
    purpose: eventDoc.severity === 'CRITICAL' ? 'critical_alerts' : 'agricultural_advisory',
  });

  if (!smsEligibility.eligible) {
    return {
      triggered: false,
      reason: smsEligibility.reason,
      reasonCode: smsEligibility.reasonCode,
    };
  }

  const smsPrefEnabled =
    smsEligibility.preferences?.channelPreferences?.sms?.fallbackEnabled ||
    smsEligibility.preferences?.smsFallbackEligible ||
    smsEligibility.preferences?.channelPreferences?.sms?.enabled;
  if (!smsPrefEnabled) {
    return {
      triggered: false,
      reason: 'Farmer has not enabled SMS fallback or SMS delivery preference',
      reasonCode: 'SMS_FALLBACK_DISABLED',
    };
  }

  failedDeliveryDoc.fallbackTriggered = true;
  await failedDeliveryDoc.save();

  const lang = eventDoc.preferredLanguage || smsEligibility.preferences?.preferredLanguage || 'gu';
  const template = eventDoc.templateKey ? await getTemplateByKey(eventDoc.templateKey) : null;
  const smsBody = eventDoc.localizedContent?.[lang]?.body || eventDoc.localizedContent?.en?.body || '';

  const smsDelivery = await createDeliveryRecord({
    notificationEventId: eventDoc._id,
    kisanId: eventDoc.kisanId,
    channel: 'sms',
    provider: options.smsConfigOverride?.provider || process.env.SMS_PROVIDER || 'msg91_dlt',
    language: lang,
    recipientMasked: smsEligibility.targetMasked,
    templateKey: eventDoc.templateKey || '',
    fallbackFromDeliveryId: failedDeliveryDoc._id,
  });

  const smsResult = await sendSmsMessage(
    {
      toNumber: smsEligibility.targetNumber,
      template,
      language: lang,
      templateParams: eventDoc.templateParams || {},
      customText: smsBody,
    },
    {
      fetchImpl: options.smsFetchImpl || options.fetchImpl,
      configOverride: options.smsConfigOverride,
      allowSandboxTemplateOverride: options.allowSandboxTemplateOverride,
    }
  );

  await recordProviderDispatchResult(smsDelivery, smsResult);
  if (!smsResult.success) {
    await handleFailedDeliveryRetryPolicy(smsDelivery, smsResult, options);
  }

  failedDeliveryDoc.fallbackDeliveryId = smsDelivery._id;
  await failedDeliveryDoc.save();

  return {
    triggered: true,
    smsDelivery,
    smsResult,
  };
}

export async function executeSingleChannelDelivery(deliveryDoc, options = {}) {
  const eventDoc = await NotificationEvent.findById(deliveryDoc.notificationEventId);
  if (!eventDoc) return { success: false, reason: 'Parent NotificationEvent missing' };
  if (eventDoc.expiresAt && new Date(eventDoc.expiresAt) < new Date()) {
    deliveryDoc.deliveryStatus = 'EXPIRED';
    deliveryDoc.retryEligible = false;
    await deliveryDoc.save();
    return { success: false, deliveryStatus: 'EXPIRED' };
  }

  const eligibility = await checkChannelEligibility(eventDoc.kisanId, {
    channel: deliveryDoc.channel,
    category: eventDoc.category,
    purpose: eventDoc.severity === 'CRITICAL' ? 'critical_alerts' : 'agricultural_advisory',
  });

  if (!eligibility.eligible) {
    deliveryDoc.deliveryStatus =
      eligibility.reasonCode === 'SKIPPED_UNVERIFIED_NUMBER'
        ? 'SKIPPED_UNVERIFIED_NUMBER'
        : 'SKIPPED_NO_CONSENT';
    deliveryDoc.isPermanentFailure = true;
    deliveryDoc.retryEligible = false;
    deliveryDoc.failureCode = eligibility.reasonCode;
    deliveryDoc.failureReason = eligibility.reason;
    await deliveryDoc.save();
    return { success: false, deliveryStatus: deliveryDoc.deliveryStatus, reason: eligibility.reason };
  }

  const lang = deliveryDoc.language || eventDoc.preferredLanguage || 'gu';
  const template = eventDoc.templateKey ? await getTemplateByKey(eventDoc.templateKey) : null;
  const localized = eventDoc.localizedContent?.[lang] || eventDoc.localizedContent?.en || {};

  let result;
  if (deliveryDoc.channel === 'whatsapp') {
    result = await sendWhatsAppMessage(
      {
        toNumber: eligibility.targetNumber,
        template,
        language: lang,
        templateParams: eventDoc.templateParams || {},
        sessionText: `${localized.title}\n\n${localized.body}`,
        within24HourWindow: Boolean(options.within24HourWindow),
      },
      {
        fetchImpl: options.waFetchImpl || options.fetchImpl,
        configOverride: options.waConfigOverride,
        allowSandboxTemplateOverride: options.allowSandboxTemplateOverride,
        providerMode: options.providerMode,
      }
    );
  } else if (deliveryDoc.channel === 'sms') {
    result = await sendSmsMessage(
      {
        toNumber: eligibility.targetNumber,
        template,
        language: lang,
        templateParams: eventDoc.templateParams || {},
        customText: localized.body,
      },
      {
        fetchImpl: options.smsFetchImpl || options.fetchImpl,
        configOverride: options.smsConfigOverride,
        allowSandboxTemplateOverride: options.allowSandboxTemplateOverride,
        providerMode: options.providerMode,
      }
    );
  } else if (deliveryDoc.channel === 'voice') {
    result = await initiateOutboundVoiceCall(
      {
        toNumber: eligibility.targetNumber,
        language: lang,
        scriptText: `${localized.title}. ${localized.body}`,
      },
      {
        fetchImpl: options.voiceFetchImpl || options.fetchImpl,
        configOverride: options.voiceConfigOverride,
        providerMode: options.providerMode,
      }
    );
  } else {
    
    result = {
      success: true,
      deliveryStatus: 'DELIVERED',
      provider: 'in_app_feed',
      providerMode: 'INTERNAL_FEED',
      recipientMasked: 'app_inbox',
    };
  }

  await recordProviderDispatchResult(deliveryDoc, result);
  if (!result.success) {
    const retryOutcome = await handleFailedDeliveryRetryPolicy(deliveryDoc, result, options);
    if (
      options.enableAutoSmsFallback !== false &&
      deliveryDoc.channel === 'whatsapp' &&
      retryOutcome.fallbackEligible
    ) {
      await evaluateAndTriggerSmsFallback(deliveryDoc, eventDoc, options);
    }
  }

  return { success: result.success, deliveryStatus: deliveryDoc.deliveryStatus, delivery: deliveryDoc };
}

export async function orchestrateNotificationEvent(eventDoc, options = {}) {
  const now = options.now || new Date();

  if (eventDoc.expiresAt && new Date(eventDoc.expiresAt) < now) {
    eventDoc.overallStatus = 'EXPIRED';
    eventDoc.suppressionReason = 'Event expired prior to dispatch';
    await eventDoc.save();
    return { event: eventDoc, deliveries: [], skippedReason: 'EXPIRED' };
  }

  const { kisan, preferences: pref } = await getOrInitializePreferences(eventDoc.kisanId);
  const lang = eventDoc.preferredLanguage || pref.preferredLanguage || kisan.preferredLanguage || 'gu';
  eventDoc.preferredLanguage = lang;

  if (eventDoc.category && pref.alertCategories && pref.alertCategories[eventDoc.category] === false) {
    eventDoc.overallStatus = 'SUPPRESSED_PREFERENCE';
    eventDoc.suppressionReason = `Farmer disabled alert category "${eventDoc.category}"`;
    await eventDoc.save();
    return { event: eventDoc, deliveries: [], skippedReason: 'SUPPRESSED_PREFERENCE' };
  }

  const quietNow = isWithinQuietHours(pref.quietHours, options.currentTimeOverride || now);
  const emergencyOverride = isEmergencyOverridePermitted(eventDoc, pref);

  if (quietNow && !emergencyOverride) {
    eventDoc.overallStatus = 'DEFERRED_QUIET_HOURS';
    eventDoc.suppressionReason = `Deferred due to farmer quiet hours (${pref.quietHours.start}-${pref.quietHours.end} IST)`;
    await eventDoc.save();

    const deferredDelivery = await createDeliveryRecord({
      notificationEventId: eventDoc._id,
      kisanId: eventDoc.kisanId,
      channel: pref.preferredPrimaryChannel || 'push',
      provider: 'quiet_hours_scheduler',
      providerMode: 'INTERNAL_FEED',
      templateKey: eventDoc.templateKey || '',
      language: lang,
      deliveryStatus: 'DEFERRED_QUIET_HOURS',
      recipientMasked: maskPhoneNumber(kisan.registeredMobile),
    });

    return { event: eventDoc, deliveries: [deferredDelivery], deferredByQuietHours: true };
  }

  const requestedChannels = Array.isArray(options.channels)
    ? options.channels
    : eventDoc.eligibleChannels?.length
    ? [...eventDoc.eligibleChannels]
    : [pref.preferredPrimaryChannel || 'push'];

  const deliveries = [];
  let anyAcceptedOrDelivered = false;
  let anyConfigPending = false;
  let anyFailed = false;

  const uniqueChannels = [...new Set(requestedChannels)];
  for (const ch of uniqueChannels) {
    const eligibility = await checkChannelEligibility(eventDoc.kisanId, {
      channel: ch,
      category: eventDoc.category,
      purpose: eventDoc.severity === 'CRITICAL' ? 'critical_alerts' : 'agricultural_advisory',
    });

    if (!eligibility.eligible) {
      
      if (ch !== 'push') {
        const skipped = await createDeliveryRecord({
          notificationEventId: eventDoc._id,
          kisanId: eventDoc.kisanId,
          channel: ch,
          provider: ch === 'whatsapp' ? 'meta_whatsapp_cloud' : ch === 'sms' ? 'msg91_dlt' : 'exotel_voice',
          templateKey: eventDoc.templateKey || '',
          language: lang,
          deliveryStatus:
            eligibility.reasonCode === 'SKIPPED_UNVERIFIED_NUMBER'
              ? 'SKIPPED_UNVERIFIED_NUMBER'
              : 'SKIPPED_NO_CONSENT',
          recipientMasked: maskPhoneNumber(kisan.registeredMobile),
        });
        skipped.failureCode = eligibility.reasonCode;
        skipped.failureReason = eligibility.reason;
        skipped.isPermanentFailure = true;
        skipped.retryEligible = false;
        await skipped.save();
        deliveries.push(skipped);
      }
      continue;
    }

    const template = eventDoc.templateKey ? await getTemplateByKey(eventDoc.templateKey) : null;
    const providerName =
      ch === 'whatsapp'
        ? 'meta_whatsapp_cloud'
        : ch === 'sms'
        ? options.smsConfigOverride?.provider || process.env.SMS_PROVIDER || 'msg91_dlt'
        : ch === 'voice'
        ? options.voiceConfigOverride?.provider || process.env.VOICE_PROVIDER || 'exotel_voice'
        : 'in_app_feed';

    const deliveryDoc = await createDeliveryRecord({
      notificationEventId: eventDoc._id,
      kisanId: eventDoc.kisanId,
      channel: ch,
      provider: providerName,
      templateKey: eventDoc.templateKey || '',
      language: lang,
      recipientMasked: eligibility.targetMasked || 'app_inbox',
      deliveryStatus: 'QUEUED',
    });

    const outcome = await executeSingleChannelDelivery(deliveryDoc, {
      ...options,
      enableAutoSmsFallback: options.enableAutoSmsFallback && ch === 'whatsapp' && !uniqueChannels.includes('sms'),
    });

    deliveries.push(deliveryDoc);

    if (deliveryDoc.deliveryStatus === 'DELIVERED') {
      anyAcceptedOrDelivered = true;
    } else if (deliveryDoc.deliveryStatus === 'ACCEPTED' || deliveryDoc.deliveryStatus === 'SENT') {
      anyAcceptedOrDelivered = true;
    } else if (deliveryDoc.deliveryStatus === 'PENDING_PROVIDER_CONFIG') {
      anyConfigPending = true;
    } else if (['FAILED', 'REJECTED', 'DEAD_LETTER'].includes(deliveryDoc.deliveryStatus)) {
      anyFailed = true;
    }
  }

  if (deliveries.length === 0) {
    eventDoc.overallStatus = 'SUPPRESSED_NO_CONSENT';
    eventDoc.suppressionReason = 'No eligible consented channel available for dispatch';
  } else if (deliveries.some((d) => d.deliveryStatus === 'DELIVERED')) {
    eventDoc.overallStatus =
      deliveries.every((d) => d.deliveryStatus === 'DELIVERED') ? 'DELIVERED' : 'PARTIALLY_DELIVERED';
  } else if (anyAcceptedOrDelivered) {
    eventDoc.overallStatus = 'ACCEPTED';
  } else if (anyConfigPending) {
    eventDoc.overallStatus = 'PENDING_PROVIDER_CONFIG';
  } else if (anyFailed) {
    eventDoc.overallStatus = 'FAILED';
  } else {
    eventDoc.overallStatus = 'SUPPRESSED_NO_CONSENT';
  }

  await eventDoc.save();
  return { event: eventDoc, deliveries };
}

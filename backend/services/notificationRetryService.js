import NotificationDelivery from '../models/NotificationDelivery.js';
import NotificationEvent from '../models/NotificationEvent.js';

const PERMANENT_FAILURE_CODES = new Set([
  'INVALID_WHATSAPP_RECIPIENT',
  'INVALID_SMS_MOBILE',
  'INVALID_VOICE_MOBILE',
  'UNVERIFIED_PHONE_NUMBER',
  'SKIPPED_NO_CONSENT',
  'SKIPPED_UNAPPROVED_TEMPLATE',
  'DLT_REGISTRATION_INCOMPLETE',
  'DLT_TEMPLATE_REJECTED',
  'CONSENT_REVOKED',
  'META_131026', 
  'META_131030', 
  'META_132001', 
  'META_400',
  'META_401',
  'META_403',
]);

export function classifyFailure({ failureCode = '', deliveryStatus = '', isPermanentFlag = false } = {}) {
  if (
    isPermanentFlag ||
    ['REJECTED', 'SKIPPED_NO_CONSENT', 'SKIPPED_UNAPPROVED_TEMPLATE', 'SKIPPED_UNVERIFIED_NUMBER', 'EXPIRED'].includes(
      deliveryStatus
    ) ||
    PERMANENT_FAILURE_CODES.has(String(failureCode))
  ) {
    return { isPermanentFailure: true, retryEligible: false };
  }

  if (deliveryStatus === 'PENDING_PROVIDER_CONFIG') {
    return { isPermanentFailure: false, retryEligible: false };
  }

  return { isPermanentFailure: false, retryEligible: true };
}

export function computeNextBackoffMs(attemptCount = 1, { baseDelayMs = 15000, retryAfterSeconds = 0 } = {}) {
  const safeAttempt = Math.max(1, Number(attemptCount) || 1);
  const expMs = Math.min(60 * 60 * 1000, baseDelayMs * Math.pow(4, safeAttempt - 1));
  if (retryAfterSeconds && Number(retryAfterSeconds) > 0) {
    return Math.max(expMs, Number(retryAfterSeconds) * 1000);
  }
  return expMs;
}

export async function handleFailedDeliveryRetryPolicy(deliveryDoc, failureInfo = {}, options = {}) {
  const { failureCode = '', failureReason = '', retryAfterSeconds = 0, isPermanentFailure = false } = failureInfo;
  const classification = classifyFailure({
    failureCode,
    deliveryStatus: deliveryDoc.deliveryStatus,
    isPermanentFlag: isPermanentFailure || deliveryDoc.isPermanentFailure,
  });

  if (classification.isPermanentFailure) {
    deliveryDoc.isPermanentFailure = true;
    deliveryDoc.retryEligible = false;
    deliveryDoc.nextRetryAt = null;
    if (deliveryDoc.deliveryStatus === 'FAILED') {
      deliveryDoc.deliveryStatus = 'REJECTED';
    }
    await deliveryDoc.save();
    return {
      action: 'PERMANENT_FAILURE_NO_RETRY',
      delivery: deliveryDoc,
      fallbackEligible: deliveryDoc.channel === 'whatsapp' && !deliveryDoc.fallbackTriggered,
    };
  }

  if (deliveryDoc.deliveryStatus === 'PENDING_PROVIDER_CONFIG') {
    deliveryDoc.retryEligible = false;
    deliveryDoc.nextRetryAt = null;
    await deliveryDoc.save();
    return {
      action: 'AWAITING_PROVIDER_CONFIGURATION',
      delivery: deliveryDoc,
      fallbackEligible: false,
    };
  }

  const maxRetries = deliveryDoc.maxRetries ?? 3;
  if (deliveryDoc.attemptCount >= maxRetries) {
    deliveryDoc.deliveryStatus = 'DEAD_LETTER';
    deliveryDoc.retryEligible = false;
    deliveryDoc.nextRetryAt = null;
    deliveryDoc.failureCode = failureCode || deliveryDoc.failureCode || 'MAX_RETRIES_EXCEEDED';
    deliveryDoc.failureReason =
      failureReason || deliveryDoc.failureReason || `Exceeded maximum retry limit (${maxRetries})`;
    await deliveryDoc.save();

    await NotificationEvent.findByIdAndUpdate(deliveryDoc.notificationEventId, {
      overallStatus: 'FAILED',
    });

    return {
      action: 'MOVED_TO_DEAD_LETTER',
      delivery: deliveryDoc,
      fallbackEligible: deliveryDoc.channel === 'whatsapp' && !deliveryDoc.fallbackTriggered,
    };
  }

  const backoffMs = computeNextBackoffMs(deliveryDoc.attemptCount, {
    baseDelayMs: options.baseDelayMs || 15000,
    retryAfterSeconds,
  });

  deliveryDoc.retryEligible = true;
  deliveryDoc.nextRetryAt = new Date(Date.now() + backoffMs);
  await deliveryDoc.save();

  return {
    action: 'SCHEDULED_EXPONENTIAL_BACKOFF',
    backoffMs,
    nextRetryAt: deliveryDoc.nextRetryAt,
    delivery: deliveryDoc,
    fallbackEligible: false,
  };
}

export async function executeDueRetries(dispatchDeliveryFn, options = {}) {
  const now = options.now || new Date();
  const dueDeliveries = await NotificationDelivery.find({
    retryEligible: true,
    isPermanentFailure: false,
    nextRetryAt: { $ne: null, $lte: now },
    deliveryStatus: { $in: ['QUEUED', 'FAILED', 'UNDELIVERED'] },
  }).limit(options.batchSize || 25);

  const results = [];
  for (const delivery of dueDeliveries) {
    if (delivery.attemptCount >= (delivery.maxRetries ?? 3)) {
      const deadLetterRes = await handleFailedDeliveryRetryPolicy(delivery, {
        failureCode: 'MAX_RETRIES_EXCEEDED',
      });
      results.push(deadLetterRes);
      continue;
    }

    delivery.attemptCount += 1;
    delivery.nextRetryAt = null;
    await delivery.save();

    const outcome = await dispatchDeliveryFn(delivery, options);
    results.push({ deliveryId: delivery._id, outcome });
  }

  return results;
}

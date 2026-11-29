import NotificationDelivery from '../models/NotificationDelivery.js';
import NotificationEvent from '../models/NotificationEvent.js';

const TERMINAL_OR_HIGHER_RANK = {
  QUEUED: 1,
  DEFERRED_QUIET_HOURS: 1,
  PENDING_PROVIDER_CONFIG: 1,
  ACCEPTED: 2,
  SENT: 3,
  DELIVERED: 4,
  READ: 5,
  
  UNDELIVERED: 4,
  FAILED: 4,
  REJECTED: 5,
  EXPIRED: 5,
  DEAD_LETTER: 6,
  SKIPPED_NO_CONSENT: 6,
  SKIPPED_UNVERIFIED_NUMBER: 6,
  SKIPPED_UNAPPROVED_TEMPLATE: 6,
};

export function isSafeStatusTransition(currentStatus, nextStatus) {
  if (currentStatus === nextStatus) return true;
  if (currentStatus === 'DELIVERED') {
    return nextStatus === 'DELIVERED' || nextStatus === 'READ';
  }
  if (currentStatus === 'READ' && nextStatus !== 'READ') {
    return false;
  }
  if (['REJECTED', 'DEAD_LETTER', 'EXPIRED'].includes(currentStatus) && ['ACCEPTED', 'SENT', 'QUEUED'].includes(nextStatus)) {
    return false;
  }
  const curRank = TERMINAL_OR_HIGHER_RANK[currentStatus] || 0;
  const nextRank = TERMINAL_OR_HIGHER_RANK[nextStatus] || 0;
  return nextRank >= curRank;
}

export async function createDeliveryRecord({
  notificationEventId,
  kisanId,
  channel,
  provider,
  providerMode = 'UNCONFIGURED',
  templateKey = '',
  templateReferenceId = '',
  language = 'gu',
  recipientMasked = '',
  deliveryStatus = 'QUEUED',
  maxRetries = 3,
  fallbackFromDeliveryId = null,
}) {
  return NotificationDelivery.create({
    notificationEventId,
    kisanId,
    channel,
    provider,
    providerMode,
    templateKey,
    templateReferenceId,
    language,
    recipientMasked,
    deliveryStatus,
    attemptCount: deliveryStatus.startsWith('SKIPPED_') || deliveryStatus === 'PENDING_PROVIDER_CONFIG' ? 0 : 1,
    maxRetries,
    retryEligible: !deliveryStatus.startsWith('SKIPPED_') && deliveryStatus !== 'PENDING_PROVIDER_CONFIG',
    fallbackFromDeliveryId,
  });
}

export async function recordProviderDispatchResult(deliveryDoc, result) {
  deliveryDoc.provider = result.provider || deliveryDoc.provider;
  deliveryDoc.providerMode = result.providerMode || deliveryDoc.providerMode;
  deliveryDoc.deliveryStatus = result.deliveryStatus || 'FAILED';
  deliveryDoc.providerMessageId = result.providerMessageId || deliveryDoc.providerMessageId;
  deliveryDoc.recipientMasked = result.recipientMasked || deliveryDoc.recipientMasked;
  deliveryDoc.templateReferenceId = result.templateReferenceId || deliveryDoc.templateReferenceId;
  deliveryDoc.failureCode = result.failureCode || '';
  deliveryDoc.failureReason = result.failureReason || '';
  deliveryDoc.isPermanentFailure = Boolean(result.isPermanentFailure);
  deliveryDoc.retryEligible = Boolean(result.retryEligible);

  if (result.whatsappMetadata) deliveryDoc.whatsappMetadata = result.whatsappMetadata;
  if (result.dltMetadata) deliveryDoc.dltMetadata = result.dltMetadata;
  if (['ACCEPTED', 'SENT'].includes(deliveryDoc.deliveryStatus) && !deliveryDoc.sentAt) {
    deliveryDoc.sentAt = new Date();
  }

  await deliveryDoc.save();

  if (deliveryDoc.deliveryStatus === 'ACCEPTED' || deliveryDoc.deliveryStatus === 'SENT') {
    await NotificationEvent.findByIdAndUpdate(deliveryDoc.notificationEventId, {
      overallStatus: 'ACCEPTED',
    });
  } else if (deliveryDoc.deliveryStatus === 'PENDING_PROVIDER_CONFIG') {
    await NotificationEvent.findOneAndUpdate(
      { _id: deliveryDoc.notificationEventId, overallStatus: 'CREATED' },
      { overallStatus: 'PENDING_PROVIDER_CONFIG' }
    );
  }

  return deliveryDoc;
}

export async function reconcileDeliveryWebhook({
  providerMessageId,
  webhookEventId,
  mappedStatus,
  rawStatus,
  failureCode = '',
  failureReason = '',
  isPermanentFailure = false,
  timestamp = new Date(),
}) {
  if (!providerMessageId) {
    return { found: false, duplicate: false, reason: 'Missing providerMessageId' };
  }

  const delivery = await NotificationDelivery.findOne({ providerMessageId });
  if (!delivery) {
    return { found: false, duplicate: false, reason: `No delivery found for messageId ${providerMessageId}` };
  }

  const eventKey = String(webhookEventId || `${providerMessageId}_${rawStatus}`);
  const alreadyProcessed = delivery.webhookEvents.some((ev) => ev.webhookEventId === eventKey);

  if (alreadyProcessed) {
    return {
      found: true,
      duplicate: true,
      processed: false,
      shouldConsiderFallback: false,
      delivery,
      message: 'Duplicate webhook callback ignored idempotently',
    };
  }

  delivery.webhookEvents.push({
    webhookEventId: eventKey,
    rawStatus: String(rawStatus || mappedStatus),
    mappedStatus,
    receivedAt: timestamp ? new Date(timestamp) : new Date(),
    note: failureReason || '',
  });

  if (!isSafeStatusTransition(delivery.deliveryStatus, mappedStatus)) {
    await delivery.save();
    return {
      found: true,
      duplicate: false,
      processed: false,
      ignoredOutOfOrder: true,
      shouldConsiderFallback: false,
      delivery,
      message: `Ignored out-of-order transition from ${delivery.deliveryStatus} to ${mappedStatus}`,
    };
  }

  delivery.deliveryStatus = mappedStatus;

  if (mappedStatus === 'SENT' && !delivery.sentAt) {
    delivery.sentAt = new Date();
    delivery.retryEligible = false;
  } else if (mappedStatus === 'DELIVERED') {
    delivery.deliveredAt = new Date();
    delivery.retryEligible = false;
    delivery.nextRetryAt = null;
    delivery.failureCode = '';
    delivery.failureReason = '';
  } else if (mappedStatus === 'READ') {
    if (!delivery.deliveredAt) delivery.deliveredAt = new Date();
    delivery.readAt = new Date();
    delivery.retryEligible = false;
  } else if (['FAILED', 'UNDELIVERED', 'REJECTED', 'EXPIRED'].includes(mappedStatus)) {
    delivery.failureCode = failureCode || delivery.failureCode;
    delivery.failureReason = failureReason || delivery.failureReason;
    if (mappedStatus === 'REJECTED' || mappedStatus === 'EXPIRED' || isPermanentFailure) {
      delivery.isPermanentFailure = true;
      delivery.retryEligible = false;
    }
  }

  await delivery.save();

  const parentEvent = await NotificationEvent.findById(delivery.notificationEventId);
  if (parentEvent) {
    if (mappedStatus === 'DELIVERED' || mappedStatus === 'READ') {
      parentEvent.overallStatus = 'DELIVERED';
    } else if (['FAILED', 'UNDELIVERED', 'REJECTED', 'EXPIRED'].includes(mappedStatus) && parentEvent.overallStatus !== 'DELIVERED') {
      parentEvent.overallStatus = 'FAILED';
    }
    await parentEvent.save();
  }

  const shouldConsiderFallback =
    delivery.channel === 'whatsapp' &&
    ['FAILED', 'UNDELIVERED', 'REJECTED', 'EXPIRED'].includes(mappedStatus) &&
    !delivery.fallbackTriggered &&
    !delivery.fallbackDeliveryId;

  return {
    found: true,
    duplicate: false,
    processed: true,
    shouldConsiderFallback,
    delivery,
    parentEvent,
  };
}

export async function getFarmerDeliveryHistory(kisanId, { page = 1, limit = 20, channel, status } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
  const query = { kisanId };
  if (channel) query.channel = channel;
  if (status) query.deliveryStatus = status;

  const [items, total] = await Promise.all([
    NotificationDelivery.find(query)
      .sort({ createdAt: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .populate('notificationEventId', 'eventType severity category cropOrCommodity mandiName localizedContent deepLink')
      .lean(),
    NotificationDelivery.countDocuments(query),
  ]);

  return {
    items,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

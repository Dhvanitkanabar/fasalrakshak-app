import mongoose from 'mongoose';

const webhookReceiptSchema = new mongoose.Schema(
  {
    webhookEventId: { type: String, required: true },
    rawStatus: { type: String, default: '' },
    mappedStatus: { type: String, default: '' },
    receivedAt: { type: Date, default: Date.now },
    note: { type: String, default: '' },
  },
  { _id: false }
);

const notificationDeliverySchema = new mongoose.Schema(
  {
    notificationEventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NotificationEvent',
      required: [true, 'NotificationEvent ID is required'],
      index: true,
    },
    kisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Kisan',
      required: [true, 'Kisan ID is required'],
      index: true,
    },
    channel: {
      type: String,
      enum: ['push', 'whatsapp', 'sms', 'voice'],
      required: true,
      index: true,
    },
    provider: {
      type: String,
      required: true,
      trim: true,
    },
    providerMode: {
      type: String,
      enum: ['PRODUCTION_LIVE', 'SANDBOX_TEST', 'HTTP_MOCK', 'UNCONFIGURED', 'INTERNAL_FEED'],
      default: 'UNCONFIGURED',
    },
    providerMessageId: {
      type: String,
      default: '',
      index: true,
    },
    templateKey: {
      type: String,
      default: '',
    },
    templateReferenceId: {
      type: String,
      default: '',
    },
    language: {
      type: String,
      enum: ['gu', 'hi', 'en'],
      default: 'gu',
    },
    recipientMasked: {
      type: String,
      default: '',
    },
    deliveryStatus: {
      type: String,
      enum: [
        'QUEUED',
        'PENDING_PROVIDER_CONFIG',
        'SKIPPED_NO_CONSENT',
        'SKIPPED_UNVERIFIED_NUMBER',
        'SKIPPED_UNAPPROVED_TEMPLATE',
        'DEFERRED_QUIET_HOURS',
        'ACCEPTED',
        'SENT',
        'DELIVERED',
        'READ',
        'FAILED',
        'UNDELIVERED',
        'REJECTED',
        'EXPIRED',
        'DEAD_LETTER',
      ],
      default: 'QUEUED',
      index: true,
    },
    attemptCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    maxRetries: {
      type: Number,
      default: 3,
      min: 0,
    },
    retryEligible: {
      type: Boolean,
      default: true,
    },
    nextRetryAt: {
      type: Date,
      default: null,
      index: true,
    },
    isPermanentFailure: {
      type: Boolean,
      default: false,
    },
    failureCode: {
      type: String,
      default: '',
    },
    failureReason: {
      type: String,
      default: '',
    },
    sentAt: {
      type: Date,
      default: null,
    },
    deliveredAt: {
      type: Date,
      default: null,
    },
    readAt: {
      type: Date,
      default: null,
    },
    fallbackTriggered: {
      type: Boolean,
      default: false,
    },
    fallbackFromDeliveryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NotificationDelivery',
      default: null,
    },
    fallbackDeliveryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'NotificationDelivery',
      default: null,
    },
    dltMetadata: {
      peIdConfigured: { type: Boolean, default: false },
      senderId: { type: String, default: '' },
      dltTemplateId: { type: String, default: '' },
      classification: { type: String, default: '' },
    },
    whatsappMetadata: {
      templateCategory: { type: String, default: '' },
      withinCustomerServiceWindow: { type: Boolean, default: false },
      approvalStatus: { type: String, default: '' },
    },
    webhookEvents: {
      type: [webhookReceiptSchema],
      default: [],
    },
  },
  { timestamps: true }
);

notificationDeliverySchema.index({ kisanId: 1, createdAt: -1 });
notificationDeliverySchema.index({ deliveryStatus: 1, retryEligible: 1, nextRetryAt: 1 });

const NotificationDelivery = mongoose.model('NotificationDelivery', notificationDeliverySchema);

export default NotificationDelivery;

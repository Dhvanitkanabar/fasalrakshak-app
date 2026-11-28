import mongoose from 'mongoose';

const localizedTextSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
  },
  { _id: false }
);

const notificationEventSchema = new mongoose.Schema(
  {
    kisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Kisan',
      required: [true, 'Kisan ID is required'],
      index: true,
    },
    eventType: {
      type: String,
      required: [true, 'Event type is required'],
      trim: true,
      index: true,
    },
    sourceModule: {
      type: String,
      enum: [
        'crop',
        'scan',
        'soil',
        'scheme',
        'input',
        'market',
        'storage',
        'communication',
      ],
      required: true,
    },
    category: {
      type: String,
      enum: [
        'weatherAlerts',
        'pestDiseaseAlerts',
        'mandiPriceAlerts',
        'govtSchemesAlerts',
        'storageAlerts',
        'inputVerificationAlerts',
        'advisoryAlerts',
      ],
      required: true,
      index: true,
    },
    severity: {
      type: String,
      enum: ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFORMATIONAL'],
      default: 'MEDIUM',
      index: true,
    },
    resourceType: {
      type: String,
      default: '',
    },
    resourceId: {
      type: String,
      default: '',
    },
    cropOrCommodity: {
      type: String,
      default: '',
    },
    mandiName: {
      type: String,
      default: '',
    },
    templateKey: {
      type: String,
      default: '',
    },
    templateParams: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    dedupKey: {
      type: String,
      required: true,
      index: true,
    },
    idempotencyKey: {
      type: String,
      unique: true,
      sparse: true,
    },
    preferredLanguage: {
      type: String,
      enum: ['gu', 'hi', 'en'],
      default: 'gu',
    },
    localizedContent: {
      en: { type: localizedTextSchema, required: true },
      hi: { type: localizedTextSchema, required: true },
      gu: { type: localizedTextSchema, required: true },
    },
    deepLink: {
      screen: { type: String, default: 'Home' },
      params: { type: mongoose.Schema.Types.Mixed, default: {} },
    },
    eligibleChannels: {
      type: [String],
      default: ['push'],
    },
    overallStatus: {
      type: String,
      enum: [
        'CREATED',
        'SUPPRESSED_DEDUP',
        'SUPPRESSED_COOLDOWN',
        'SUPPRESSED_PREFERENCE',
        'SUPPRESSED_NO_CONSENT',
        'DEFERRED_QUIET_HOURS',
        'EXPIRED',
        'DISPATCH_ATTEMPTED',
        'ACCEPTED',
        'PARTIALLY_DELIVERED',
        'DELIVERED',
        'PENDING_PROVIDER_CONFIG',
        'FAILED',
      ],
      default: 'CREATED',
      index: true,
    },
    suppressionReason: {
      type: String,
      default: '',
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
    eventTimestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

notificationEventSchema.index({ kisanId: 1, eventTimestamp: -1 });
notificationEventSchema.index({ kisanId: 1, isRead: 1, eventTimestamp: -1 });
notificationEventSchema.index({ kisanId: 1, dedupKey: 1, eventTimestamp: -1 });

const NotificationEvent = mongoose.model('NotificationEvent', notificationEventSchema);

export default NotificationEvent;

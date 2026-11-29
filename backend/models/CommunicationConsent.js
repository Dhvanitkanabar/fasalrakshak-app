import mongoose from 'mongoose';

const consentHistoryEntrySchema = new mongoose.Schema(
  {
    status: {
      type: String,
      enum: ['GRANTED', 'REVOKED'],
      required: true,
    },
    timestamp: {
      type: Date,
      required: true,
      default: Date.now,
    },
    source: {
      type: String,
      default: '',
    },
    consentVersion: {
      type: String,
      default: 'v1.0-gujarat-agri-2026',
    },
    reason: {
      type: String,
      default: '',
    },
  },
  { _id: false }
);

const communicationConsentSchema = new mongoose.Schema(
  {
    kisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Kisan',
      required: [true, 'Farmer Kisan ID is required'],
      index: true,
    },
    channel: {
      type: String,
      enum: ['whatsapp', 'sms', 'voice', 'push'],
      required: [true, 'Communication channel is required'],
      index: true,
    },
    purpose: {
      type: String,
      enum: [
        'agricultural_advisory',
        'transactional_service',
        'critical_alerts',
        'promotional',
      ],
      default: 'agricultural_advisory',
    },
    consentStatus: {
      type: String,
      enum: ['GRANTED', 'REVOKED'],
      required: true,
    },
    consentTimestamp: {
      type: Date,
      required: true,
      default: Date.now,
    },
    consentSource: {
      type: String,
      required: true,
      trim: true,
    },
    consentVersion: {
      type: String,
      required: true,
      default: 'v1.0-gujarat-agri-2026',
    },
    revocationTimestamp: {
      type: Date,
      default: null,
    },
    revocationSource: {
      type: String,
      default: '',
    },
    verificationStatus: {
      type: String,
      enum: ['UNVERIFIED', 'PENDING_VERIFICATION', 'VERIFIED'],
      default: 'UNVERIFIED',
    },
    targetNumberMasked: {
      type: String,
      default: '',
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
    auditTrail: {
      type: [consentHistoryEntrySchema],
      default: [],
    },
  },
  { timestamps: true }
);

communicationConsentSchema.index({ kisanId: 1, channel: 1, purpose: 1, createdAt: -1 });
communicationConsentSchema.index({ kisanId: 1, consentStatus: 1, isActive: 1 });

const CommunicationConsent = mongoose.model('CommunicationConsent', communicationConsentSchema);

export default CommunicationConsent;

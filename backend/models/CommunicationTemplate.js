import mongoose from 'mongoose';

const localizedTemplateSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    body: { type: String, required: true },
    footer: { type: String, default: '' },
  },
  { _id: false }
);

const communicationTemplateSchema = new mongoose.Schema(
  {
    templateKey: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    category: {
      type: String,
      enum: [
        'crop_risk',
        'weather',
        'mandi_price',
        'storage_logistics',
        'govt_scheme',
        'input_verification',
        'account_verification',
        'advisory',
      ],
      required: true,
    },
    metaTemplateCategory: {
      type: String,
      enum: ['UTILITY', 'AUTHENTICATION', 'MARKETING'],
      default: 'UTILITY',
    },
    dltClassification: {
      type: String,
      enum: ['service_implicit', 'service_explicit', 'transactional', 'promotional'],
      default: 'service_implicit',
    },
    isEmergencyEligible: {
      type: Boolean,
      default: false,
    },
    placeholders: {
      type: [String],
      default: [],
    },
    content: {
      en: { type: localizedTemplateSchema, required: true },
      hi: { type: localizedTemplateSchema, required: true },
      gu: { type: localizedTemplateSchema, required: true },
    },
    whatsappConfig: {
      templateName: { type: String, default: '' },
      namespace: { type: String, default: '' },
      approvalStatus: {
        type: String,
        enum: ['DRAFT_LOCAL_ONLY', 'PENDING_META_APPROVAL', 'APPROVED', 'REJECTED'],
        default: 'DRAFT_LOCAL_ONLY',
      },
      approvedProviderTemplateIds: {
        en: { type: String, default: '' },
        hi: { type: String, default: '' },
        gu: { type: String, default: '' },
      },
      languageMapping: {
        en: { type: String, default: 'en' },
        hi: { type: String, default: 'hi' },
        gu: { type: String, default: 'gu' },
      },
      approvalNote: {
        type: String,
        default: 'Illustrative template — requires Meta WhatsApp Business Manager approval before live business-initiated dispatch.',
      },
    },
    smsConfig: {
      dltTemplateId: { type: String, default: '' },
      dltEntityId: { type: String, default: '' },
      senderId: { type: String, default: '' },
      approvalStatus: {
        type: String,
        enum: ['DRAFT_LOCAL_ONLY', 'PENDING_DLT_REGISTRATION', 'APPROVED', 'REJECTED'],
        default: 'DRAFT_LOCAL_ONLY',
      },
      approvalNote: {
        type: String,
        default: 'Requires Indian TRAI DLT PE ID, Content Template ID, and approved Header before carrier dispatch.',
      },
    },
    voiceConfig: {
      ttsSupported: { type: Boolean, default: true },
      locales: {
        en: { type: String, default: 'en-IN' },
        hi: { type: String, default: 'hi-IN' },
        gu: { type: String, default: 'gu-IN' },
      },
    },
    version: {
      type: String,
      default: '1.0.0',
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

const CommunicationTemplate = mongoose.model('CommunicationTemplate', communicationTemplateSchema);

export default CommunicationTemplate;

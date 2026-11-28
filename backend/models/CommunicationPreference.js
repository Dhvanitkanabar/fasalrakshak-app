import mongoose from 'mongoose';

const communicationPreferenceSchema = new mongoose.Schema(
  {
    kisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Kisan',
      required: [true, 'Farmer Kisan ID is required'],
      unique: true,
      index: true,
    },
    whatsappNumber: {
      type: String,
      default: '',
      trim: true,
      validate: {
        validator: function (v) {
          if (!v || String(v).trim() === '') return true;
          const cleaned = String(v).replace(/\s+/g, '').replace(/^\+91/, '');
          return /^[6-9]\d{9}$/.test(cleaned);
        },
        message: 'WhatsApp number must be a valid 10-digit Indian mobile number',
      },
    },
    mobileVerified: {
      type: Boolean,
      default: false,
    },
    mobileVerifiedAt: {
      type: Date,
      default: null,
    },
    mobileVerificationMethod: {
      type: String,
      enum: ['none', 'pin_session_verified', 'otp_verified', 'provider_confirmed'],
      default: 'none',
    },
    whatsappNumberVerified: {
      type: Boolean,
      default: false,
    },
    whatsappVerifiedAt: {
      type: Date,
      default: null,
    },
    preferredLanguage: {
      type: String,
      enum: ['gu', 'hi', 'en'],
      default: 'gu',
    },
    preferredPrimaryChannel: {
      type: String,
      enum: ['push', 'whatsapp', 'sms', 'voice'],
      default: 'push',
    },
    channelPreferences: {
      push: {
        enabled: { type: Boolean, default: true },
      },
      whatsapp: {
        enabled: { type: Boolean, default: false },
      },
      sms: {
        enabled: { type: Boolean, default: false },
        fallbackEnabled: { type: Boolean, default: false },
      },
      voice: {
        enabled: { type: Boolean, default: false },
      },
    },
    alertCategories: {
      weatherAlerts: { type: Boolean, default: true },
      pestDiseaseAlerts: { type: Boolean, default: true },
      mandiPriceAlerts: { type: Boolean, default: false },
      govtSchemesAlerts: { type: Boolean, default: false },
      storageAlerts: { type: Boolean, default: true },
      inputVerificationAlerts: { type: Boolean, default: true },
      advisoryAlerts: { type: Boolean, default: true },
    },
    quietHours: {
      enabled: { type: Boolean, default: false },
      start: {
        type: String,
        default: '21:00',
        match: /^([01]\d|2[0-3]):([0-5]\d)$/,
      },
      end: {
        type: String,
        default: '07:00',
        match: /^([01]\d|2[0-3]):([0-5]\d)$/,
      },
      timezone: { type: String, default: 'Asia/Kolkata' },
    },
    emergencyCommunication: {
      criticalWeatherOverride: { type: Boolean, default: false },
      criticalCropOutbreakOverride: { type: Boolean, default: false },
      criticalStorageHazardOverride: { type: Boolean, default: false },
      legalNote: {
        type: String,
        default:
          'Emergency overrides only apply where farmer channel consent, mobile verification, and regulatory permissions exist.',
      },
    },
    frequencyControls: {
      maxDailyNonCritical: { type: Number, default: 6, min: 1, max: 50 },
      cooldownHours: { type: Number, default: 6, min: 1, max: 72 },
      priceAlertChangePercentThreshold: { type: Number, default: 5, min: 1, max: 50 },
    },
    smsFallbackEligible: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const CommunicationPreference = mongoose.model('CommunicationPreference', communicationPreferenceSchema);

export default CommunicationPreference;

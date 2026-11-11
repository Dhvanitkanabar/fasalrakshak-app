import mongoose from 'mongoose';

const activeCropSchema = new mongoose.Schema({
  cropId: {
    type: String,
    default: () => new mongoose.Types.ObjectId().toString(),
  },
  cropName: {
    type: String,
    required: [true, 'Crop name is required'],
    trim: true,
  },
  variety: {
    type: String,
    default: '',
    trim: true,
  },
  sowingDate: {
    type: Date,
    required: [true, 'Sowing date is required'],
    validate: {
      validator: function (value) {
        return value && !isNaN(value.getTime()) && value <= new Date(Date.now() + 24 * 60 * 60 * 1000); 
      },
      message: 'Sowing date cannot be in the future',
    },
  },
  acreage: {
    type: Number,
    required: [true, 'Acreage is required'],
    min: [0.01, 'Acreage must be greater than 0'],
  },
  soilType: {
    type: String,
    default: '',
    trim: true,
  },
  irrigationType: {
    type: String,
    default: '',
    trim: true,
  },
  estimatedStage: {
    type: String,
    default: 'vegetative',
    trim: true,
  },
  farmerConfirmedStage: {
    type: String,
    default: '',
    trim: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

const channelConsentSchema = new mongoose.Schema({
  enabled: {
    type: Boolean,
    default: false,
  },
  consented: {
    type: Boolean,
    default: false,
  },
  consentTimestamp: {
    type: Date,
    default: null,
  },
  consentSource: {
    type: String,
    default: '',
  },
  optOutTimestamp: {
    type: Date,
    default: null,
  },
}, { _id: false });

const communicationPreferencesSchema = new mongoose.Schema({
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
  deviceType: {
    type: String,
    enum: ['smartphone', 'basic_phone', 'shared_phone'],
    default: 'smartphone',
  },
  alertCategories: {
    weatherAlerts: { type: Boolean, default: true },
    pestDiseaseAlerts: { type: Boolean, default: true },
    mandiPriceAlerts: { type: Boolean, default: false },
    govtSchemesAlerts: { type: Boolean, default: false },
  },
  quietHours: {
    enabled: { type: Boolean, default: false },
    start: { type: String, default: '21:00' },
    end: { type: String, default: '07:00' },
  },
  channels: {
    push: {
      type: channelConsentSchema,
      default: () => ({
        enabled: true,
        consented: false,
        consentTimestamp: null,
        consentSource: '',
        optOutTimestamp: null,
      }),
    },
    whatsapp: {
      type: channelConsentSchema,
      default: () => ({
        enabled: false,
        consented: false,
        consentTimestamp: null,
        consentSource: '',
        optOutTimestamp: null,
      }),
    },
    sms: {
      type: channelConsentSchema,
      default: () => ({
        enabled: false,
        consented: false,
        consentTimestamp: null,
        consentSource: '',
        optOutTimestamp: null,
      }),
    },
    voice: {
      type: channelConsentSchema,
      default: () => ({
        enabled: false,
        consented: false,
        consentTimestamp: null,
        consentSource: '',
        optOutTimestamp: null,
      }),
    },
  },
}, { _id: false });

const kisanSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 60,
  },
  mobile: {
    type: String,
    required: true,
    unique: true,
    match: /^[6-9]\d{9}$/,
  },
  pin: {
    type: String,
    required: true,
  },
  gender: {
    type: String,
    enum: ['male', 'female', 'other'],
    required: true,
  },
  village: {
    type: String,
    required: true,
    trim: true,
  },
  district: {
    type: String,
    required: true,
    trim: true,
  },
  taluka: {
    type: String,
    default: '',
    trim: true,
  },
  state: {
    type: String,
    default: 'Gujarat',
  },
  pincode: {
    type: String,
    default: '',
    trim: true,
    validate: {
      validator: function (v) {
        if (v === '' || v === null || v === undefined) return true;
        const cleaned = String(v).trim();
        return cleaned === '' || /^\d{6}$/.test(cleaned);
      },
      message: 'PIN code must be a valid 6-digit postal code',
    },
  },
  devicePushPermission: {
    type: String,
    enum: ['granted', 'denied', 'prompt', 'not_supported'],
    default: 'prompt',
  },
  cropTypes: {
    type: [String],
    default: [],
  },
  landSize: {
    type: String,
    default: '',
  },
  irrigationMethod: {
    type: String,
    default: '',
  },
  farmingType: {
    type: String,
    default: '',
  },
  profilePhoto: {
    type: String,
    default: '',
  },
  preferredLanguage: {
    type: String,
    enum: ['gu', 'hi', 'en'],
    default: 'gu',
  },
  deviceType: {
    type: String,
    enum: ['smartphone', 'basic_phone', 'shared_phone'],
    default: 'smartphone',
  },
  communication: {
    type: communicationPreferencesSchema,
    default: () => ({}),
  },
  activeCrops: {
    type: [activeCropSchema],
    default: [],
  },
  totalScans: {
    type: Number,
    default: 0,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  lastLoginAt: {
    type: Date,
    default: Date.now,
  },
});

const Kisan = mongoose.model('Kisan', kisanSchema);

export default Kisan;

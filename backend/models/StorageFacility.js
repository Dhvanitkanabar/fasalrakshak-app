import mongoose from 'mongoose';

const storageFacilitySchema = new mongoose.Schema(
  {
    facilityId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    nameGu: {
      type: String,
      trim: true,
      default: '',
    },
    nameHi: {
      type: String,
      trim: true,
      default: '',
    },
    type: {
      type: String,
      enum: ['government', 'cooperative', 'private', 'cold_storage', 'grain_warehouse'],
      required: true,
      index: true,
    },
    category: {
      type: String,
      enum: ['grain_warehouse', 'cold_storage', 'custom_bonded', 'open_plinth'],
      default: 'grain_warehouse',
    },
    district: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
      index: true,
    },
    taluka: {
      type: String,
      trim: true,
      default: '',
    },
    village: {
      type: String,
      trim: true,
      default: '',
    },
    address: {
      type: String,
      required: true,
      trim: true,
    },
    coordinates: {
      lat: { type: Number, default: null },
      lon: { type: Number, default: null },
    },
    contactPhone: {
      type: String,
      trim: true,
      default: '',
    },
    operator: {
      type: String,
      trim: true,
      default: '',
    },
    totalCapacityMT: {
      type: Number,
      default: 0,
    },
    availableCapacityMT: {
      type: Number,
      default: null,
    },
    isCapacityLiveVerified: {
      type: Boolean,
      default: false,
    },
    capacityNote: {
      type: String,
      default: '',
    },
    verifiedMonthlyChargePerQuintal: {
      type: Number,
      default: 0,
    },
    chargeUnit: {
      type: String,
      default: '₹/quintal/month',
    },
    isChargeVerified: {
      type: Boolean,
      default: true,
    },
    acceptedCrops: [{
      type: String,
      trim: true,
      lowercase: true,
    }],
    servicesAvailable: [{
      type: String,
      trim: true,
    }],
    dataFreshnessStatus: {
      type: String,
      enum: ['VERIFIED_REFERENCE', 'NEEDS_VERIFICATION', 'UNAVAILABLE'],
      default: 'VERIFIED_REFERENCE',
    },
    source: {
      type: String,
      default: 'GSWC / WDRA / NHB Directory',
    },
    sourceUrl: {
      type: String,
      default: '',
    },
    lastVerifiedDate: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

storageFacilitySchema.index({ district: 1, type: 1 });

export default mongoose.model('StorageFacility', storageFacilitySchema);

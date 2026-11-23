import mongoose from 'mongoose';

const mandiPriceSchema = new mongoose.Schema(
  {
    commodity: {
      type: String,
      required: [true, 'Commodity is required'],
      trim: true,
      lowercase: true,
      index: true,
    },
    variety: {
      type: String,
      trim: true,
      default: '',
    },
    state: {
      type: String,
      trim: true,
      default: 'Gujarat',
    },
    district: {
      type: String,
      required: [true, 'District is required'],
      trim: true,
      lowercase: true,
      index: true,
    },
    mandiId: {
      type: String,
      required: [true, 'Mandi ID is required'],
      trim: true,
      lowercase: true,
      index: true,
    },
    mandiName: {
      type: String,
      required: [true, 'Mandi name is required'],
      trim: true,
    },
    marketDate: {
      type: String,
      required: [true, 'Market date is required'],
      trim: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Market date must be in YYYY-MM-DD format'],
      index: true,
    },
    minPrice: {
      type: Number,
      required: [true, 'Minimum price is required'],
      min: [0, 'Minimum price cannot be negative'],
    },
    maxPrice: {
      type: Number,
      required: [true, 'Maximum price is required'],
      min: [0, 'Maximum price cannot be negative'],
    },
    modalPrice: {
      type: Number,
      required: [true, 'Modal price is required'],
      min: [0, 'Modal price cannot be negative'],
    },
    arrivalQuantity: {
      type: Number,
      default: null,
      min: [0, 'Arrival quantity cannot be negative'],
    },
    arrivalUnit: {
      type: String,
      trim: true,
      default: 'quintal',
    },
    priceUnit: {
      type: String,
      trim: true,
      default: '₹/quintal',
    },
    source: {
      type: String,
      trim: true,
      default: 'AGMARKNET / Gujarat APMC',
    },
    sourceUrl: {
      type: String,
      trim: true,
      default: 'https://agmarknet.gov.in',
    },
    originalUpdateDate: {
      type: String,
      trim: true,
      default: '',
    },
    retrievedAt: {
      type: Date,
      default: Date.now,
    },
    freshnessStatus: {
      type: String,
      enum: ['LATEST_AVAILABLE', 'DELAYED', 'STALE', 'SOURCE_UNAVAILABLE'],
      default: 'LATEST_AVAILABLE',
    },
  },
  {
    timestamps: true,
  }
);

mandiPriceSchema.index({ commodity: 1, mandiId: 1, marketDate: 1 }, { unique: true });
mandiPriceSchema.index({ commodity: 1, district: 1, marketDate: -1 });
mandiPriceSchema.index({ marketDate: -1, modalPrice: -1 });

export default mongoose.model('MandiPrice', mandiPriceSchema);

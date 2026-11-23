import mongoose from 'mongoose';

const marketWatchlistSchema = new mongoose.Schema(
  {
    kisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Kisan',
      required: [true, 'Kisan ID is required'],
      index: true,
    },
    commodity: {
      type: String,
      required: [true, 'Commodity is required'],
      trim: true,
      lowercase: true,
    },
    commodityName: {
      type: String,
      trim: true,
      default: '',
    },
    mandiId: {
      type: String,
      required: [true, 'Mandi ID is required'],
      trim: true,
      lowercase: true,
    },
    mandiName: {
      type: String,
      required: [true, 'Mandi name is required'],
      trim: true,
    },
    targetPrice: {
      type: Number,
      required: [true, 'Target price is required'],
      min: [1, 'Target price must be greater than zero'],
    },
    condition: {
      type: String,
      enum: ['ABOVE', 'BELOW', 'EQUAL_OR_ABOVE'],
      default: 'EQUAL_OR_ABOVE',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [200, 'Notes cannot exceed 200 characters'],
      default: '',
    },
    active: {
      type: Boolean,
      default: true,
    },
    lastEvaluatedPrice: {
      type: Number,
      default: null,
    },
    lastEvaluatedDate: {
      type: String,
      default: null,
    },
    isTargetReached: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

marketWatchlistSchema.index({ kisanId: 1, commodity: 1, mandiId: 1 }, { unique: true });

export default mongoose.model('MarketWatchlist', marketWatchlistSchema);

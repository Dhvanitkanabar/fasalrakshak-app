import mongoose from 'mongoose';

const storageInventorySchema = new mongoose.Schema(
  {
    kisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Kisan',
      required: [true, 'Kisan ID is required'],
      index: true,
    },
    harvestRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HarvestRecord',
      required: [true, 'Linked harvest record ID is required'],
      index: true,
    },
    cropId: {
      type: String,
      required: [true, 'Crop identifier is required'],
      trim: true,
      lowercase: true,
    },
    cropName: {
      type: String,
      required: [true, 'Crop name is required'],
      trim: true,
    },
    variety: {
      type: String,
      trim: true,
      default: '',
    },
    facilityId: {
      type: String,
      default: null,
      trim: true,
    },
    facilityName: {
      type: String,
      required: [true, 'Facility name is required'],
      trim: true,
      default: 'On-Farm Storage',
    },
    facilityType: {
      type: String,
      enum: [
        'farm_storage',
        'government_warehouse',
        'cooperative_warehouse',
        'private_warehouse',
        'cold_storage',
        'apmc_godown',
      ],
      default: 'farm_storage',
    },
    lotNumber: {
      type: String,
      required: true,
      trim: true,
    },
    storedQuantityQuintals: {
      type: Number,
      required: [true, 'Initial stored quantity is required'],
      min: [0.01, 'Stored quantity must be greater than zero'],
    },
    availableQuantityQuintals: {
      type: Number,
      required: [true, 'Available quantity is required'],
      min: [0, 'Available quantity cannot be negative'],
    },
    dispatchedQuantityQuintals: {
      type: Number,
      default: 0,
      min: [0, 'Dispatched quantity cannot be negative'],
    },
    storageStartDate: {
      type: Date,
      default: Date.now,
    },
    expectedDurationMonths: {
      type: Number,
      default: 3,
      min: [1, 'Duration must be at least 1 month'],
    },
    monthlyStorageChargePerQuintal: {
      type: Number,
      default: 0,
      min: [0, 'Storage charge cannot be negative'],
    },
    bagCount: {
      type: Number,
      default: null,
      min: [0, 'Bag count cannot be negative'],
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'PARTIALLY_DISPATCHED', 'COMPLETELY_DISPATCHED', 'DAMAGED'],
      default: 'ACTIVE',
      index: true,
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [300, 'Notes cannot exceed 300 characters'],
      default: '',
    },
  },
  {
    timestamps: true,
  }
);

storageInventorySchema.index({ kisanId: 1, status: 1 });
storageInventorySchema.index({ kisanId: 1, cropId: 1 });

export default mongoose.model('StorageInventory', storageInventorySchema);

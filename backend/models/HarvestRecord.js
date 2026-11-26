import mongoose from 'mongoose';

const harvestRecordSchema = new mongoose.Schema(
  {
    kisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Kisan',
      required: [true, 'Kisan ID is required'],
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
    harvestedQuantity: {
      type: Number,
      required: [true, 'Harvested quantity is required'],
      min: [0.01, 'Quantity must be greater than zero'],
    },
    unit: {
      type: String,
      enum: ['quintal', 'kg', 'tonne', 'mann'],
      default: 'quintal',
    },
    quantityQuintals: {
      type: Number,
      required: [true, 'Normalized quantity in quintals is required'],
      min: [0.01, 'Quantity in quintals must be greater than zero'],
    },
    harvestDate: {
      type: Date,
      required: [true, 'Harvest date is required'],
      validate: {
        validator: function (val) {
          
          return val && val <= new Date(Date.now() + 24 * 60 * 60 * 1000);
        },
        message: 'Harvest date cannot be in the future',
      },
      index: true,
    },
    currentStorageLocation: {
      type: String,
      required: [true, 'Current storage location is required'],
      trim: true,
    },
    moisturePercentage: {
      type: Number,
      default: null,
      min: [0, 'Moisture percentage cannot be negative'],
      max: [100, 'Moisture percentage cannot exceed 100%'],
    },
    qualityCondition: {
      type: String,
      enum: ['GRADE_A', 'GRADE_B', 'FAQ', 'DAMAGED'],
      default: 'FAQ',
    },
    storedQuantityQuintals: {
      type: Number,
      default: 0,
      min: [0, 'Stored quantity cannot be negative'],
    },
    dispatchedQuantityQuintals: {
      type: Number,
      default: 0,
      min: [0, 'Dispatched quantity cannot be negative'],
    },
    soldQuantityQuintals: {
      type: Number,
      default: 0,
      min: [0, 'Sold quantity cannot be negative'],
    },
    availableQuantityQuintals: {
      type: Number,
      required: true,
      min: [0, 'Available quantity cannot be negative'],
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

harvestRecordSchema.index({ kisanId: 1, harvestDate: -1 });
harvestRecordSchema.index({ kisanId: 1, cropId: 1 });

export default mongoose.model('HarvestRecord', harvestRecordSchema);

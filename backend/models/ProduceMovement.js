import mongoose from 'mongoose';

const produceMovementSchema = new mongoose.Schema(
  {
    kisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Kisan',
      required: [true, 'Kisan ID is required'],
      index: true,
    },
    inventoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'StorageInventory',
      required: [true, 'Storage Inventory ID is required'],
      index: true,
    },
    harvestRecordId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'HarvestRecord',
      required: [true, 'Harvest Record ID is required'],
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
    movementType: {
      type: String,
      enum: [
        'INTAKE',
        'DISPATCH_TO_MANDI',
        'DISPATCH_TO_WAREHOUSE',
        'DISPATCH_TO_BUYER',
        'LOSS_OR_DAMAGE',
      ],
      required: [true, 'Movement type is required'],
    },
    quantityQuintals: {
      type: Number,
      required: [true, 'Quantity in quintals is required'],
      min: [0.01, 'Quantity must be greater than zero'],
    },
    movementDate: {
      type: Date,
      default: Date.now,
      index: true,
    },
    destination: {
      type: String,
      required: [true, 'Destination or location is required'],
      trim: true,
    },
    vehicleType: {
      type: String,
      trim: true,
      default: '',
    },
    vehicleNumber: {
      type: String,
      trim: true,
      default: '',
    },
    transportCost: {
      type: Number,
      default: 0,
      min: [0, 'Transport cost cannot be negative'],
    },
    invoiceOrBillNumber: {
      type: String,
      trim: true,
      default: '',
    },
    receiverName: {
      type: String,
      trim: true,
      default: '',
    },
    balanceAfterMovement: {
      type: Number,
      required: [true, 'Balance after movement is required'],
      min: [0, 'Balance cannot be negative'],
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

produceMovementSchema.index({ kisanId: 1, movementDate: -1 });

export default mongoose.model('ProduceMovement', produceMovementSchema);

import mongoose from 'mongoose';

const inputVerificationSchema = new mongoose.Schema({
  kisanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Kisan',
    required: [true, 'Kisan ID is required'],
    index: true,
  },
  category: {
    type: String,
    enum: ['seed', 'fertilizer', 'pesticide'],
    required: [true, 'Category is required (seed, fertilizer, pesticide)'],
    index: true,
  },
  productName: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  manufacturer: {
    type: String,
    default: '',
    trim: true,
  },
  batchNumber: {
    type: String,
    default: '',
    trim: true,
  },
  registrationNumber: {
    type: String,
    default: '',
    trim: true,
  },
  barcode: {
    type: String,
    default: '',
    trim: true,
  },
  verificationStatus: {
    type: String,
    enum: [
      'VERIFIED_REFERENCE',
      'INFORMATION_MISMATCH',
      'NOT_FOUND',
      'UNABLE_TO_VERIFY',
    ],
    required: true,
  },
  statusTitle: {
    en: { type: String, required: true },
    gu: { type: String, required: true },
    hi: { type: String, required: true },
  },
  statusExplanation: {
    en: { type: String, required: true },
    gu: { type: String, required: true },
    hi: { type: String, required: true },
  },
  matchingFields: {
    type: [String],
    default: [],
  },
  discrepancies: {
    type: [String],
    default: [],
  },
  sourceReference: {
    name: { type: String, default: '' },
    organization: { type: String, default: '' },
    regulatoryAct: { type: String, default: '' },
    officialPortalUrl: { type: String, default: '' },
    lastVerifiedDate: { type: String, default: '' },
  },
  verifiedAt: {
    type: Date,
    default: Date.now,
  },
});

const InputVerification = mongoose.model('InputVerification', inputVerificationSchema);

export default InputVerification;

import mongoose from 'mongoose';

const inputComplaintSchema = new mongoose.Schema({
  kisanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Kisan',
    required: [true, 'Kisan ID is required'],
    index: true,
  },
  verificationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'InputVerification',
    default: null,
  },
  category: {
    type: String,
    enum: ['seed', 'fertilizer', 'pesticide'],
    required: [true, 'Category is required'],
  },
  productName: {
    type: String,
    required: [true, 'Product name is required'],
    trim: true,
  },
  brandOrManufacturer: {
    type: String,
    default: '',
    trim: true,
  },
  batchNumber: {
    type: String,
    default: '',
    trim: true,
  },
  sellerName: {
    type: String,
    default: '',
    trim: true,
  },
  sellerAddressOrVillage: {
    type: String,
    default: '',
    trim: true,
  },
  purchaseDate: {
    type: Date,
    default: null,
  },
  billNumber: {
    type: String,
    default: '',
    trim: true,
  },
  issueType: {
    type: String,
    enum: [
      'poor_germination',
      'adulterated_fertilizer',
      'ineffective_pesticide',
      'suspected_counterfeit',
      'overcharging_mrp',
      'expired_product',
      'no_receipt_given',
      'other',
    ],
    required: [true, 'Issue type is required'],
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    minlength: 10,
    maxlength: 2000,
  },
  photographUrl: {
    type: String,
    default: '',
  },
  status: {
    type: String,
    enum: ['recorded_locally', 'under_farmer_review', 'escalated_to_helpline'],
    default: 'recorded_locally',
  },
  officialComplaintGuidance: {
    districtAuthority: {
      type: String,
      default: 'District Agriculture Officer (DAO) / Joint Director of Agriculture',
    },
    helplinePhone: {
      type: String,
      default: '1800-180-1551 (Kisan Call Centre) / 1915 (National Consumer Helpline)',
    },
    officialPortalUrl: {
      type: String,
      default: 'https://consumerhelpline.gov.in',
    },
    note: {
      type: String,
      default: 'This report is saved locally in your farm records. To initiate legal inspection or statutory seed sampling, file a physical complaint with the District Agriculture Officer along with your purchase bill and sealed batch container.',
    },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const InputComplaint = mongoose.model('InputComplaint', inputComplaintSchema);

export default InputComplaint;

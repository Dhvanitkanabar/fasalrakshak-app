import mongoose from 'mongoose';

const checklistItemSchema = new mongoose.Schema({
  docId: {
    type: String,
    required: true,
  },
  docName: {
    type: String,
    required: true,
  },
  docNameGu: {
    type: String,
    default: '',
  },
  docNameHi: {
    type: String,
    default: '',
  },
  isCompleted: {
    type: Boolean,
    default: false,
  },
  notes: {
    type: String,
    default: '',
    trim: true,
  },
}, { _id: false });

const schemeApplicationSchema = new mongoose.Schema({
  kisanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Kisan',
    required: [true, 'Kisan ID is required'],
    index: true,
  },
  schemeId: {
    type: String,
    required: [true, 'Scheme ID is required'],
    trim: true,
    index: true,
  },
  schemeName: {
    type: String,
    required: true,
  },
  schemeCategory: {
    type: String,
    default: 'central',
  },
  isSaved: {
    type: Boolean,
    default: true,
  },
  savedAt: {
    type: Date,
    default: Date.now,
  },
  applicationStatus: {
    type: String,
    enum: [
      'not_started',
      'documents_ready',
      'applied_on_portal',
      'under_verification',
      'approved',
      'rejected',
    ],
    default: 'not_started',
  },
  portalReferenceNumber: {
    type: String,
    default: '',
    trim: true,
  },
  appliedDate: {
    type: Date,
    default: null,
  },
  farmerNotes: {
    type: String,
    default: '',
    trim: true,
  },
  checklist: {
    type: [checklistItemSchema],
    default: [],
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

schemeApplicationSchema.index({ kisanId: 1, schemeId: 1 }, { unique: true });

schemeApplicationSchema.pre('save', function (next) {
  this.updatedAt = new Date();
  next();
});

const SchemeApplication = mongoose.model('SchemeApplication', schemeApplicationSchema);

export default SchemeApplication;

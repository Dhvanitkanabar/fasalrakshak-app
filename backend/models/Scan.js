import mongoose from 'mongoose';

const scanSchema = new mongoose.Schema({
  kisanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Kisan',
    required: true,
  },
  crop: {
    type: String,
    default: '',
    trim: true,
  },
  cropName: {
    type: String,
    default: '',
    trim: true,
  },
  disease: {
    type: String,
    default: '',
    trim: true,
  },
  diseaseName: {
    type: String,
    default: '',
    trim: true,
  },
  confidencePercent: {
    type: Number,
    min: 0,
    max: 100,
    default: 95,
  },
  healthStatus: {
    type: String,
    enum: ['healthy', 'diseased', 'uncertain'],
    default: 'diseased',
  },
  severity: {
    type: String,
    enum: ['low', 'medium', 'high', 'critical'],
    default: 'medium',
  },
  treatment: {
    type: String,
    default: '',
  },
  preventionTips: {
    type: [String],
    default: [],
  },
  imageUrl: {
    type: String,
    default: '',
  },
  location: {
    village: { type: String, default: '' },
    district: { type: String, default: '' },
    state: { type: String, default: 'Gujarat' },
  },
  scannedAt: {
    type: Date,
    default: Date.now,
  },
});

const Scan = mongoose.model('Scan', scanSchema);

export default Scan;

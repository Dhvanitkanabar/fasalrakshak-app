import mongoose from 'mongoose';

const soilReportSchema = new mongoose.Schema(
  {
    kisanId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Kisan',
      required: true,
      index: true,
    },
    sampleName: {
      type: String,
      default: 'Farm Soil Sample',
    },
    crop: {
      type: String,
      default: 'General',
    },
    soilType: {
      type: String,
      default: 'Alluvial',
    },
    parameters: {
      nitrogen: { type: Number, required: true }, 
      phosphorus: { type: Number, required: true }, 
      potassium: { type: Number, required: true }, 
      pH: { type: Number, default: 7.0 },
      organicCarbon: { type: Number, default: 0.65 }, 
      moisture: { type: Number, default: 15 }, 
    },
    score: {
      type: Number,
      required: true,
    },
    status: {
      type: String,
      enum: ['Excellent', 'Good', 'Moderate', 'Deficient'],
      default: 'Good',
    },
    deficiencies: [
      {
        nutrient: String,
        severity: String,
        impact: String,
      },
    ],
    recommendations: {
      chemical: [
        {
          fertilizer: String,
          dosage: String,
          timing: String,
          note: String,
        },
      ],
      organic: [
        {
          input: String,
          dosage: String,
          benefit: String,
        },
      ],
    },
    reportSource: {
      type: String,
      enum: ['manual', 'pdf_ocr', 'image_scan', 'MANUAL_ENTRY', 'PDF_OCR', 'IMAGE_OCR'],
      default: 'manual',
    },
    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

export const SoilReport = mongoose.model('SoilReport', soilReportSchema);
export default SoilReport;

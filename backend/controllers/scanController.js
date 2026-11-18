import Scan from '../models/Scan.js';
import Kisan from '../models/Kisan.js';
import { createAndProcessNotificationEvent } from '../services/notificationEventService.js';

export const saveScan = async (req, res) => {
  try {
    const userId = req.user._id;
    const body = req.body || {};

    const crop = String(body.crop || body.cropName || 'Crop').trim();
    const disease = String(body.disease || body.diseaseName || 'Disease').trim();
    const healthStatus = ['healthy', 'diseased', 'uncertain'].includes(body.healthStatus)
      ? body.healthStatus
      : 'diseased';
    const severity = ['low', 'medium', 'high', 'critical'].includes(body.severity)
      ? body.severity
      : 'medium';
    const parsedConfidence = Number(body.confidencePercent);
    const confidencePercent = Number.isFinite(parsedConfidence)
      ? Math.min(100, Math.max(0, parsedConfidence))
      : 95;

    const safeImageUrl =
      typeof body.imageUrl === 'string' && /^https?:\/\//i.test(body.imageUrl.trim())
        ? body.imageUrl.trim().slice(0, 500)
        : '';

    const safeTreatment =
      typeof body.treatment === 'string'
        ? body.treatment.trim()
        : Array.isArray(body.treatments) && body.treatments[0]?.detail
        ? String(body.treatments[0].detail).trim()
        : '';

    const newScan = new Scan({
      crop,
      cropName: String(body.cropName || crop).trim(),
      disease,
      diseaseName: String(body.diseaseName || disease).trim(),
      confidencePercent,
      healthStatus,
      severity,
      treatment: safeTreatment,
      preventionTips: Array.isArray(body.preventionTips)
        ? body.preventionTips.map((t) => String(t).trim()).slice(0, 10)
        : [],
      imageUrl: safeImageUrl,
      kisanId: userId,
      location: {
        village: req.user.village || '',
        district: req.user.district || '',
        state: req.user.state || 'Gujarat',
      },
    });

    const savedScan = await newScan.save();

    await Kisan.findByIdAndUpdate(userId, { $inc: { totalScans: 1 } });

    if (savedScan.healthStatus === 'diseased' && ['high', 'critical'].includes(savedScan.severity)) {
      createAndProcessNotificationEvent(userId, {
        eventType: 'CROP_HIGH_RISK_DISEASE',
        sourceModule: 'scan',
        category: 'pestDiseaseAlerts',
        severity: savedScan.severity === 'critical' ? 'CRITICAL' : 'HIGH',
        resourceType: 'Scan',
        resourceId: String(savedScan._id),
        cropOrCommodity: savedScan.cropName || savedScan.crop || 'Crop',
        templateKey: 'crop_disease_risk_alert',
        templateParams: {
          cropName: savedScan.cropName || savedScan.crop || 'Crop',
          riskLevel: `${String(savedScan.severity || 'HIGH').toUpperCase()} (${savedScan.diseaseName || savedScan.disease})`,
          advisoryNote: savedScan.treatment || 'Consult KVK agronomy advisory.',
        },
        deepLink: { screen: 'History', params: { scanId: String(savedScan._id) } },
        cooldownHoursOverride: 12,
      }).catch(() => {});
    }

    res.status(201).json(savedScan);
  } catch (error) {
    console.error('Save Scan Error:', error);
    res.status(500).json({ message: 'Failed to save scan to database' });
  }
};

export const getUserScans = async (req, res) => {
  try {
    const scans = await Scan.find({ kisanId: req.user._id }).sort({ scannedAt: -1 }).limit(50);
    res.status(200).json(scans);
  } catch (error) {
    console.error('Fetch Scans Error:', error);
    res.status(500).json({ message: 'Failed to fetch scan history' });
  }
};

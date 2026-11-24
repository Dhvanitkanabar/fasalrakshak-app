import Kisan from '../models/Kisan.js';
import Scan from '../models/Scan.js';
import { fetchHyperlocalWeather, evaluateCropRisk } from '../services/cropRiskEngine.js';
import { getAllSupportedCrops, getCropById, calculateCropStage } from '../data/cropRegistry.js';
import { getAdvisoriesForCrop } from '../data/advisoryLibrary.js';

export const getCropIntelligence = async (req, res) => {
  try {
    const kisanId = req.user?._id;
    if (!kisanId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const kisan = await Kisan.findById(kisanId);
    if (!kisan) {
      return res.status(404).json({ success: false, message: 'Farmer record not found' });
    }

    const district = kisan.district || 'Ahmedabad';
    const taluka = kisan.taluka || '';
    const lat = req.query.lat ? parseFloat(req.query.lat) : undefined;
    const lon = req.query.lon ? parseFloat(req.query.lon) : undefined;

    const weatherData = await fetchHyperlocalWeather(district, lat, lon);

    const recentScans = await Scan.find({ kisanId })
      .sort({ scannedAt: -1 })
      .limit(20)
      .lean();

    const activeCrops = kisan.activeCrops || [];

    const cropsIntelligence = activeCrops.map((crop) => {
      const evaluation = evaluateCropRisk({
        cropRecord: crop,
        farmerDistrict: district,
        farmerTaluka: taluka,
        weatherData,
      });

      const cropNameLower = (crop.cropName || '').toLowerCase();
      const matchingScans = recentScans.filter((s) => {
        const scanCrop = (s.cropName || s.crop || '').toLowerCase();
        return scanCrop.includes(cropNameLower) || cropNameLower.includes(scanCrop);
      });

      const cropRisks = [...evaluation.risks];
      matchingScans.filter((s) => s.healthStatus === 'diseased').slice(0, 2).forEach((s) => {
        cropRisks.push({
          cropId: crop.cropId || crop._id,
          cropName: crop.cropName,
          riskCategory: 'AI_DIAGNOSIS_LINKED',
          riskTitle: {
            en: `AI Scanner Diagnosis: ${s.diseaseName || s.disease}`,
            gu: `AI સ્કેનર નિદાન: ${s.diseaseName || s.disease}`,
            hi: `AI स्कैनर निदान: ${s.diseaseName || s.disease}`,
          },
          riskLevel: s.severity || 'medium',
          explanation: {
            en: `AI Leaf Doctor detected ${s.diseaseName || s.disease} (${s.confidencePercent}% confidence). Treatment plan available in diagnosis history.`,
            gu: `AI લીફ ડૉક્ટરે ${s.diseaseName || s.disease} (${s.confidencePercent}% ચોકસાઈ) શોધી કાઢેલ છે. સારવાર વિગતવાર ઉપલબ્ધ છે.`,
            hi: `AI लीफ डॉक्टर ने ${s.diseaseName || s.disease} (${s.confidencePercent}% सटीकता) का पता लगाया है। उपचार विवरण उपलब्ध है।`,
          },
          weatherObservations: {},
          forecastPeriod: 'Observed Diagnosis Record',
          affectedStage: crop.farmerConfirmedStage || evaluation.stageInfo.estimatedStage?.name,
          recommendedAction: {
            en: s.treatment || 'Check diagnosis history for full prescription.',
            gu: s.treatment || 'સંપૂર્ણ સારવાર માટે ઇતિહાસ તપાસો.',
            hi: s.treatment || 'पूर्ण उपचार के लिए इतिहास देखें।',
          },
          source: 'KisanDost AI Leaf Vision Engine',
          sourceDate: (s.scannedAt || new Date()).toISOString(),
          evaluationTimestamp: new Date().toISOString(),
          classification: 'AI-Generated Prediction',
        });
      });

      return {
        cropId: crop.cropId || crop._id,
        cropName: crop.cropName,
        variety: crop.variety || '',
        sowingDate: crop.sowingDate,
        acreage: crop.acreage,
        soilType: crop.soilType || '',
        irrigationType: crop.irrigationType || '',
        das: evaluation.stageInfo.daysAfterSowing,
        daysAfterSowing: evaluation.stageInfo.daysAfterSowing,
        isFutureSowingDate: Boolean(evaluation.stageInfo.isFutureSowingDate),
        isInvalidDate: Boolean(evaluation.stageInfo.isInvalidDate),
        isGenericFallback: Boolean(evaluation.stageInfo.isGenericFallback),
        isScientificallyValidated: Boolean(evaluation.stageInfo.isScientificallyValidated),
        totalDurationDays: evaluation.stageInfo.totalDurationDays,
        stageProgressPercent: evaluation.stageInfo.stageProgressPercent,
        estimatedStage: evaluation.stageInfo.estimatedStage?.name || crop.estimatedStage || 'Vegetative Growth',
        estimatedStageObj: evaluation.stageInfo.estimatedStage,
        farmerConfirmedStage: crop.farmerConfirmedStage || '',
        effectiveStage: crop.farmerConfirmedStage
          ? { id: crop.farmerConfirmedStage, name: crop.farmerConfirmedStage, isFarmerConfirmed: true }
          : { ...evaluation.stageInfo.estimatedStage, isFarmerConfirmed: false },
        allStages: evaluation.stageInfo.allStages,
        risks: cropRisks,
        advisories: evaluation.advisories,
        recentScans: matchingScans.slice(0, 3).map((s) => ({
          scanId: s._id,
          diseaseName: s.diseaseName || s.disease,
          confidencePercent: s.confidencePercent,
          healthStatus: s.healthStatus,
          severity: s.severity,
          scannedAt: s.scannedAt,
          classification: 'AI-Generated Prediction',
        })),
        createdAt: crop.createdAt,
        updatedAt: crop.updatedAt,
      };
    });

    const allRisks = cropsIntelligence.flatMap((c) => c.risks);
    let overallRiskLevel = 'low';
    if (allRisks.some((r) => r.riskLevel === 'critical')) {
      overallRiskLevel = 'critical';
    } else if (allRisks.some((r) => r.riskLevel === 'high')) {
      overallRiskLevel = 'high';
    } else if (allRisks.some((r) => r.riskLevel === 'moderate')) {
      overallRiskLevel = 'moderate';
    }

    res.status(200).json({
      success: true,
      timestamp: new Date().toISOString(),
      location: {
        district,
        taluka,
        village: kisan.village,
        latitude: weatherData.latitude,
        longitude: weatherData.longitude,
      },
      weatherSummary: {
        isAvailable: Boolean(weatherData.isAvailable),
        offline: Boolean(weatherData.offline),
        fromCache: Boolean(weatherData.fromCache),
        stale: Boolean(weatherData.stale),
        cachedAt: weatherData.cachedAt || null,
        source: weatherData.source,
        fetchedAt: weatherData.fetchedAt,
        observationTimestamp: weatherData.observationTimestamp || null,
        forecastPeriod: weatherData.forecastPeriod || null,
        currentTemp: weatherData.current?.temp ?? null,
        currentHumidity: weatherData.current?.humidity ?? null,
        windSpeed: weatherData.current?.windSpeed ?? null,
        precipitation: weatherData.current?.precipitation ?? null,
        weatherCode: weatherData.current?.weatherCode ?? null,
        forecast48h: weatherData.forecast48h,
        units: {
          temp: '°C',
          humidity: '%',
          windSpeed: 'km/h',
          precipitation: 'mm',
        },
      },
      overallRiskLevel,
      totalActiveCrops: activeCrops.length,
      crops: cropsIntelligence,
      risks: allRisks,
    });
  } catch (error) {
    console.error('Crop Intelligence error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error computing crop intelligence',
    });
  }
};

export const updateCropStage = async (req, res) => {
  try {
    const kisanId = req.user?._id;
    const { cropId } = req.params;
    const { farmerConfirmedStage } = req.body;

    if (!kisanId) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    if (!farmerConfirmedStage || typeof farmerConfirmedStage !== 'string') {
      return res.status(400).json({ success: false, message: 'Confirmed growth stage is required' });
    }

    const kisan = await Kisan.findById(kisanId);
    if (!kisan) {
      return res.status(404).json({ success: false, message: 'Farmer record not found' });
    }

    const crop = kisan.activeCrops.find(
      (c) => c.cropId === cropId || (c._id && c._id.toString() === cropId)
    );

    if (!crop) {
      return res.status(404).json({ success: false, message: 'Active crop record not found for this farmer' });
    }

    if (!crop.estimatedStage || crop.estimatedStage === 'vegetative') {
      const stageCalc = calculateCropStage(crop.cropName, crop.sowingDate);
      crop.estimatedStage = stageCalc.estimatedStage?.name || 'Vegetative Growth';
    }
    crop.farmerConfirmedStage = farmerConfirmedStage.trim();
    crop.updatedAt = new Date();

    kisan.markModified('activeCrops');
    await kisan.save();

    res.status(200).json({
      success: true,
      message: 'Growth stage confirmed successfully',
      crop: {
        cropId: crop.cropId || crop._id,
        cropName: crop.cropName,
        variety: crop.variety,
        estimatedStage: crop.estimatedStage,
        farmerConfirmedStage: crop.farmerConfirmedStage,
        updatedAt: crop.updatedAt,
      },
    });
  } catch (error) {
    console.error('Update crop stage error:', error);
    res.status(500).json({ success: false, message: error.message || 'Error updating growth stage' });
  }
};

export const getAdvisories = async (req, res) => {
  try {
    const { cropId, stageId, districtId, limit } = req.query;
    const advisories = getAdvisoriesForCrop({
      cropId,
      stageId,
      districtId,
      limit: limit ? parseInt(limit, 10) : 10,
    });

    res.status(200).json({
      success: true,
      count: advisories.length,
      advisories,
    });
  } catch (error) {
    console.error('Fetch advisories error:', error);
    res.status(500).json({ success: false, message: 'Error retrieving university advisories' });
  }
};

export const getCropRegistry = (req, res) => {
  try {
    const crops = getAllSupportedCrops();
    res.status(200).json({
      success: true,
      count: crops.length,
      crops,
    });
  } catch (error) {
    console.error('Crop registry error:', error);
    res.status(500).json({ success: false, message: 'Error retrieving crop registry' });
  }
};

import { getStorageStandardForCrop } from '../data/storageRegistry.js';

export const STATUTORY_STORAGE_DISCLAIMER =
  'Statutory Notice: These recommendations are agronomic storage guidelines based on ICAR-CIPHET and WDRA post-harvest research standards. Actual grain shelf life depends on initial grain purity, pest-proofing, and ambient microclimate. KisanDost does not guarantee an absolute shelf-life duration without periodic physical grain inspection.';

export function evaluateStorageSuitability(params = {}) {
  const {
    cropId,
    moisturePercentage,
    storageType = 'farm_shed',
    intendedDurationMonths = 3,
    ambientTemperatureC,
    ambientRelativeHumidity,
  } = params;

  if (!cropId) {
    throw new Error('Crop ID is required for storage suitability evaluation');
  }

  const standard = getStorageStandardForCrop(cropId);

  if (!standard) {
    return {
      success: true,
      cropId,
      isCertifiedCrop: false,
      notice: 'Specific scientific post-harvest standards for this crop are not in the certified Gujarat database. Follow general dry-storage protocols.',
      moistureEvaluation: {
        status: 'UNVERIFIED',
        message: 'No calibrated safe moisture threshold available for this crop.',
      },
      recommendedMethods: [
        'Store in clean, moisture-proof bags on raised wooden dunnage.',
        'Keep store room cool, dry, and rodent-free.',
      ],
      pestsAndFungi: [],
      preventiveGuidelines: ['Inspect bags bi-weekly for temperature rise or insect movement.'],
      disclaimer: STATUTORY_STORAGE_DISCLAIMER,
      evaluatedAt: new Date().toISOString(),
    };
  }

  let moistureEvaluation = {
    measuredMoisture: moisturePercentage !== undefined && moisturePercentage !== null ? Number(moisturePercentage) : null,
    safeThreshold: standard.safeMoistureMaxPercent,
    criticalThreshold: standard.criticalMoistureThreshold,
    status: 'OPTIMAL',
    severity: 'low',
    message: '',
  };

  if (moisturePercentage === undefined || moisturePercentage === null || moisturePercentage === '') {
    moistureEvaluation.status = 'UNSPECIFIED_MOISTURE';
    moistureEvaluation.severity = 'medium';
    moistureEvaluation.message = `Grain moisture was not specified. Safe baseline threshold for ${standard.cropName} is <= ${standard.safeMoistureMaxPercent}%. Measure grain moisture with a calibrated meter before closing bags.`;
  } else {
    const mVal = Number(moisturePercentage);
    if (isNaN(mVal) || mVal < 0 || mVal > 100) {
      throw new Error('Moisture percentage must be a valid number between 0 and 100');
    }

    if (mVal <= standard.safeMoistureMaxPercent) {
      moistureEvaluation.status = 'OPTIMAL';
      moistureEvaluation.severity = 'low';
      moistureEvaluation.message = `Grain moisture (${mVal}%) is well within the safe storage limit (<= ${standard.safeMoistureMaxPercent}%). Safe for designated storage period.`;
    } else if (mVal <= standard.criticalMoistureThreshold) {
      moistureEvaluation.status = 'BORDERLINE_EXCESS';
      moistureEvaluation.severity = 'high';
      moistureEvaluation.message = `Caution: Moisture (${mVal}%) exceeds safe ceiling (${standard.safeMoistureMaxPercent}%). Grain requires 2-3 days of further sun-drying on tarpaulin sheets before sealing in bags.`;
    } else {
      moistureEvaluation.status = 'CRITICAL_HAZARD';
      moistureEvaluation.severity = 'critical';
      moistureEvaluation.message = `CRITICAL HAZARD: Moisture (${mVal}%) is above dangerous threshold (${standard.criticalMoistureThreshold}%). Severe risk of internal heating, insect explosion, and mycotoxins (e.g. Aflatoxin). DO NOT STORE IN ENCLOSED WAREHOUSE OR BAGS WITHOUT IMMEDIATE SUN DRYING.`;
    }
  }

  const environmentalRisks = [];

  if (ambientRelativeHumidity !== undefined && ambientRelativeHumidity !== null) {
    const rhVal = Number(ambientRelativeHumidity);
    if (rhVal > standard.optimalRelativeHumidityMax) {
      environmentalRisks.push({
        parameter: 'Relative Humidity',
        value: `${rhVal}%`,
        safeMax: `${standard.optimalRelativeHumidityMax}%`,
        riskLevel: 'High',
        warning: `High ambient humidity (${rhVal}%) will cause dry grains to absorb atmospheric moisture (hygroscopic re-wetting), encouraging mold growth. Ensure warehouse has tight door seals or de-humidification.`,
      });
    }
  }

  if (ambientTemperatureC !== undefined && ambientTemperatureC !== null) {
    const tempVal = Number(ambientTemperatureC);
    if (tempVal > standard.optimalTempRangeC.max) {
      environmentalRisks.push({
        parameter: 'Ambient Temperature',
        value: `${tempVal}°C`,
        safeMax: `${standard.optimalTempRangeC.max}°C`,
        riskLevel: 'Moderate to High',
        warning: `Ambient warmth (${tempVal}°C) accelerates insect metabolic cycles and promotes lipid oxidation (rancidity) in oilseeds/spices. Ensure active cross-ventilation.`,
      });
    }
  }

  const facilityWarnings = [];
  const durationMonths = Number(intendedDurationMonths) || 3;

  if (['cumin', 'sesame'].includes(cropId) && durationMonths > 4 && storageType === 'farm_shed') {
    facilityWarnings.push(
      'Spices (cumin/sesame) stored beyond 4 months in non-temperature controlled farm sheds suffer severe aroma loss and brown discoloration. Professional cold storage (@ 10-14°C) is strongly advised for export-quality preservation.'
    );
  }

  if (cropId === 'groundnut' && durationMonths > 3 && moistureEvaluation.status === 'BORDERLINE_EXCESS') {
    facilityWarnings.push(
      'Storing groundnut with elevated moisture beyond 3 months creates extreme risk of Aflatoxin B1 accumulation, causing rejection at APMC auctions and oil mills.'
    );
  }

  return {
    success: true,
    cropId: standard.cropId,
    cropName: standard.cropName,
    cropNameGu: standard.cropNameGu,
    cropNameHi: standard.cropNameHi,
    isCertifiedCrop: true,
    intendedDurationMonths: durationMonths,
    storageType,
    moistureEvaluation,
    environmentalRisks,
    facilityWarnings,
    recommendedMethods: standard.recommendedStorageMethods,
    primaryPestsAndFungi: standard.primaryPestsAndFungi,
    preventiveGuidelines: standard.preventiveGuidelines,
    safeDurationConsiderations: standard.safeDurationConsiderations,
    disclaimer: STATUTORY_STORAGE_DISCLAIMER,
    evaluatedAt: new Date().toISOString(),
  };
}

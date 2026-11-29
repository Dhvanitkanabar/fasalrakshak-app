import { estimateTransportCost } from './transportEstimatorService.js';
import { getFacilityById } from '../data/gujaratStorageFacilities.js';
import { getStorageStandardForCrop } from '../data/storageRegistry.js';

export function compareLogisticsOptions(params = {}) {
  const {
    cropId = 'wheat',
    quantityQuintals,
    expectedDurationMonths = 3,
    storageMonths,
    distanceKm = 25,
    options = [],
  } = params;

  if (!quantityQuintals || Number(quantityQuintals) <= 0) {
    throw new Error('Quantity in quintals must be a positive number greater than 0');
  }

  const duration = Math.max(1, Number(expectedDurationMonths || storageMonths) || 3);
  const qty = Number(quantityQuintals);
  const dist = Number(distanceKm) || 25;

  let activeOptions = Array.isArray(options) && options.length >= 2 ? options : [
    {
      optionId: 'ON_FARM_PUCCA',
      optionName: 'On-Farm Pucca Storage / Kotha',
      nameGu: 'ખેતરે પાકો કોઠો / ગોડાઉન',
      nameHi: 'खेत पर पक्का कोठा / गोदाम',
      facilityType: 'farm_storage',
      distanceKm: Math.min(5, dist),
      vehicleType: 'tractor_trolley',
      monthlyStorageChargePerQuintal: 0,
    },
    {
      optionId: 'GSWC_WAREHOUSE',
      optionName: 'GSWC State Warehouse (e-NWR)',
      nameGu: 'GSWC સરકારી વેરહાઉસ',
      nameHi: 'GSWC सरकारी गोदाम',
      facilityType: 'government_warehouse',
      distanceKm: dist,
      vehicleType: 'pickup_vehicle',
      monthlyStorageChargePerQuintal: 8.50,
    },
    {
      optionId: 'COLD_STORAGE',
      optionName: 'Licensed Temperature-Controlled Cold Storage',
      nameGu: 'માન્ય કોલ્ડ સ્ટોરેજ',
      nameHi: 'मान्यता प्राप्त कोल्ड स्टोरेज',
      facilityType: 'cold_storage',
      distanceKm: dist + 10,
      vehicleType: 'medium_truck',
      monthlyStorageChargePerQuintal: 35.00,
    },
  ];

  const cropStandard = getStorageStandardForCrop(cropId);

  const evaluatedOptions = activeOptions.map((opt, idx) => {
    const facilityMeta = opt.facilityId ? getFacilityById(opt.facilityId) : null;
    const optionName = opt.optionName || facilityMeta?.name || `Option ${idx + 1}`;
    const facilityType = opt.facilityType || facilityMeta?.type || 'farm_storage';
    const distanceKm = opt.distanceKm !== undefined && opt.distanceKm !== null ? Number(opt.distanceKm) : 20;

    let transportResult;
    if (opt.transportCost !== undefined && opt.transportCost !== null && opt.transportCost !== '') {
      const customTransport = Number(opt.transportCost);
      transportResult = {
        totalEstimatedLogisticsCost: customTransport,
        baseFreightAmount: customTransport,
        totalHandlingCharges: 0,
      };
    } else {
      transportResult = estimateTransportCost({
        quantityQuintals: qty,
        vehicleType: opt.vehicleType || 'tractor_trolley',
        distanceKm,
        destinationName: optionName,
      });
    }

    const transportExpense = transportResult.totalEstimatedLogisticsCost;

    const monthlyRate = opt.monthlyStorageChargePerQuintal !== undefined && opt.monthlyStorageChargePerQuintal !== null
      ? Number(opt.monthlyStorageChargePerQuintal)
      : (facilityMeta ? facilityMeta.verifiedMonthlyChargePerQuintal : 0);

    const totalStorageCharge = Math.round(qty * monthlyRate * duration * 100) / 100;

    const totalLandedCost = Math.round((transportExpense + totalStorageCharge) * 100) / 100;
    const costPerQuintal = Math.round((totalLandedCost / qty) * 100) / 100;

    let suitabilityScore = 7; 
    const suitabilityNotes = [];

    if (facilityType === 'cold_storage') {
      if (['cumin', 'sesame'].includes(cropId)) {
        suitabilityScore = 10;
        suitabilityNotes.push('Excellent: Cold storage temperature zoning preserves essential oils, aroma, and seed color.');
      } else {
        suitabilityScore = 8;
        suitabilityNotes.push('Provides high protection against pests, but higher monthly refrigeration tariff applies.');
      }
    } else if (facilityType === 'government_warehouse' || facilityType === 'cooperative_warehouse') {
      suitabilityScore = 9;
      suitabilityNotes.push('WDRA certified facility with fire insurance, periodic fumigation, and electronic negotiable warehouse receipts (e-NWR) for bank pledge loans.');
    } else if (facilityType === 'farm_storage') {
      if (duration > 3 && ['cumin', 'sesame', 'groundnut'].includes(cropId)) {
        suitabilityScore = 4;
        suitabilityNotes.push('High Risk: On-farm storage without temperature and humidity control risks insect infestation and fungal spoilage over extended durations.');
      } else {
        suitabilityScore = 7;
        suitabilityNotes.push('Cost Effective: Zero monthly rental charge; suitable for short-term holding if grain moisture is strictly controlled.');
      }
    }

    return {
      optionId: opt.optionId || `opt_${idx + 1}`,
      scenarioId: opt.optionId || `opt_${idx + 1}`,
      name: optionName,
      optionName,
      nameGu: opt.nameGu || optionName,
      nameHi: opt.nameHi || optionName,
      facilityType,
      distanceKm,
      vehicleType: opt.vehicleType || 'tractor_trolley',
      transportExpense,
      freightCost: transportExpense,
      monthlyStorageChargePerQuintal: monthlyRate,
      storageRentCost: totalStorageCharge,
      totalStorageCharge,
      handlingCost: transportResult.costBreakdown?.totalHandlingCharges || 0,
      durationMonths: duration,
      totalCost: totalLandedCost,
      totalLandedCost,
      costPerQuintal,
      suitabilityScore,
      rationale: suitabilityNotes.join(' '),
      suitabilityNotes,
      servicesAvailable: facilityMeta ? facilityMeta.servicesAvailable : ['Standard Farm Handling'],
    };
  });

  const rankedBySuitability = [...evaluatedOptions].sort((a, b) => {
    if (b.suitabilityScore !== a.suitabilityScore) {
      return b.suitabilityScore - a.suitabilityScore;
    }
    return a.totalLandedCost - b.totalLandedCost;
  });

  const rankedByCost = [...evaluatedOptions].sort((a, b) => a.totalLandedCost - b.totalLandedCost);

  const bestOverallOption = rankedBySuitability[0];
  const lowestCostOption = rankedByCost[0];
  const costDiff = Math.abs(bestOverallOption.totalLandedCost - lowestCostOption.totalLandedCost);
  const breakEvenPriceDifference = Math.round((costDiff / qty) * 100) / 100;

  let decisionRationale = '';
  if (bestOverallOption.optionId === lowestCostOption.optionId) {
    decisionRationale = `${bestOverallOption.optionName} is the most balanced choice: it offers the lowest total cost (₹${bestOverallOption.totalLandedCost.toLocaleString('en-IN')}) and the highest storage suitability for your ${cropStandard?.cropName || cropId}.`;
  } else {
    decisionRationale = `${lowestCostOption.optionName} saves approximately ₹${costDiff.toLocaleString('en-IN')} in total expenses. However, ${bestOverallOption.optionName} provides superior storage conditions and safety certification, which is strongly recommended for preserving crop quality over ${duration} months.`;
  }

  return {
    success: true,
    cropId,
    cropName: cropStandard?.cropName || cropId,
    quantityQuintals: qty,
    durationMonths: duration,
    optionsCount: evaluatedOptions.length,
    recommendedScenarioId: bestOverallOption.optionId,
    breakEvenPriceDifference,
    bestOverallOption,
    lowestCostOption,
    decisionRationale,
    scenarios: rankedBySuitability,
    rankedOptions: rankedBySuitability,
    comparedAt: new Date().toISOString(),
  };
}

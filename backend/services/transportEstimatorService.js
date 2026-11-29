import { getVehicleConfig, VEHICLE_CATEGORIES } from '../data/logisticsVehicleRegistry.js';
import { findMandi } from '../data/gujaratMandis.js';
import { getFacilityById } from '../data/gujaratStorageFacilities.js';
import { calculateHaversineDistanceKm } from './marketComparisonService.js';
import { DISTRICT_COORDS } from './cropRiskEngine.js';

export const STATUTORY_TRANSPORT_DISCLAIMER =
  'Statutory Notice: Calculated transportation figures are agronomic planning estimates based on regional payload brackets and standard fuel tariffs. They do not constitute a legally binding quotation from a commercial freight operator. Actual transporter rates may vary according to rural road conditions, vehicle availability, and festival demand.';

function sanitizeNonNegative(val, fieldName) {
  if (val === undefined || val === null || val === '') return 0;
  const num = Number(val);
  if (isNaN(num)) {
    throw new Error(`Invalid value for ${fieldName}: must be a valid number`);
  }
  if (num < 0) {
    throw new Error(`${fieldName} cannot be negative (received: ${val})`);
  }
  return num;
}

export function estimateTransportCost(params = {}) {
  const {
    quantityQuintals,
    vehicleType = 'tractor_trolley',
    pickupLocation = 'Farm Gate',
    destinationId,
    destinationName,
    farmerDistrict,
    customRatePerKm,
    customHandlingRatePerQuintal,
    additionalExpenses = 0,
  } = params;

  const qty = Number(quantityQuintals);
  if (isNaN(qty) || qty <= 0) {
    throw new Error('Quantity in quintals must be a positive number greater than 0');
  }

  let distance = params.distanceKm !== undefined && params.distanceKm !== null ? Number(params.distanceKm) : null;

  if ((distance === null || isNaN(distance)) && destinationId && farmerDistrict) {
    const cleanDist = String(farmerDistrict).toLowerCase().trim().replace(/[-\s]/g, '_');
    const farmerPoint = DISTRICT_COORDS[cleanDist];

    const mandiMeta = findMandi(destinationId);
    const facilityMeta = getFacilityById(destinationId);
    const destCoords = mandiMeta?.coordinates || facilityMeta?.coordinates;

    if (farmerPoint && destCoords && destCoords.lat) {
      distance = calculateHaversineDistanceKm(farmerPoint.lat, farmerPoint.lon, destCoords.lat, destCoords.lon);
    }
  }

  if (distance === null || isNaN(distance)) {
    distance = 25; 
  }

  if (distance <= 0) {
    throw new Error('Distance in kilometers must be greater than 0');
  }

  const vConfig = getVehicleConfig(vehicleType);

  const ratePerKm = customRatePerKm !== undefined && customRatePerKm !== null && customRatePerKm !== ''
    ? sanitizeNonNegative(customRatePerKm, 'Rate per km')
    : vConfig.baseRatePerKm;

  const handlingRate = customHandlingRatePerQuintal !== undefined && customHandlingRatePerQuintal !== null && customHandlingRatePerQuintal !== ''
    ? sanitizeNonNegative(customHandlingRatePerQuintal, 'Handling rate per quintal')
    : vConfig.standardHandlingRatePerQuintal;

  const sanitizedAdditional = sanitizeNonNegative(additionalExpenses, 'Additional expenses');

  const calculatedFreight = distance * ratePerKm;
  const baseFreightAmount = Math.max(vConfig.minimumHireCharge, calculatedFreight);
  const isMinimumHireChargeApplied = baseFreightAmount === vConfig.minimumHireCharge && calculatedFreight < vConfig.minimumHireCharge;

  const totalHandlingCharges = Math.round(qty * handlingRate * 100) / 100;
  const totalEstimatedLogisticsCost = Math.round((baseFreightAmount + totalHandlingCharges + sanitizedAdditional) * 100) / 100;

  const costPerQuintal = Math.round((totalEstimatedLogisticsCost / qty) * 100) / 100;
  const costPerKilometre = Math.round((totalEstimatedLogisticsCost / distance) * 100) / 100;

  const isOverloaded = qty > (vConfig.maxPayloadTonnes * 10); 
  let overloadWarning = null;
  if (isOverloaded) {
    overloadWarning = `Caution: Lot size (${qty} quintals) exceeds the recommended maximum payload of ${vConfig.name} (${vConfig.maxPayloadTonnes * 10} quintals / ${vConfig.maxPayloadTonnes} tonnes). Multiple trips or a larger vehicle (e.g. Medium Truck) are recommended.`;
  }

  return {
    success: true,
    quantityQuintals: qty,
    distanceKm: distance,
    pickupLocation,
    destinationId: destinationId || null,
    destinationName: destinationName || 'Selected Market / Godown',
    vehicle: {
      id: vConfig.id,
      name: vConfig.name,
      nameGu: vConfig.nameGu,
      nameHi: vConfig.nameHi,
      maxPayloadQuintals: vConfig.maxPayloadTonnes * 10,
      fuelType: vConfig.fuelType,
      isOverloaded,
      overloadWarning,
    },
    costBreakdown: {
      ratePerKm,
      distanceKm: distance,
      calculatedFreight,
      minimumHireCharge: vConfig.minimumHireCharge,
      isMinimumHireChargeApplied,
      baseFreightAmount,
      handlingRatePerQuintal: handlingRate,
      totalHandlingCharges,
      additionalExpenses: sanitizedAdditional,
    },
    totalEstimatedLogisticsCost,
    costPerQuintal,
    costPerKilometre,
    disclaimer: STATUTORY_TRANSPORT_DISCLAIMER,
    calculatedAt: new Date().toISOString(),
  };
}

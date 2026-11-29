import { DISTRICT_COORDS } from './cropRiskEngine.js';
import { GUJARAT_MANDIS, findMandi } from '../data/gujaratMandis.js';
import { getLatestMarketPrices } from './marketDataService.js';
import { calculateNetReturn } from './netReturnCalculator.js';

export function calculateHaversineDistanceKm(lat1, lon1, lat2, lon2) {
  if (
    lat1 === undefined || lat1 === null ||
    lon1 === undefined || lon1 === null ||
    lat2 === undefined || lat2 === null ||
    lon2 === undefined || lon2 === null
  ) {
    return null;
  }

  const nLat1 = Number(lat1);
  const nLon1 = Number(lon1);
  const nLat2 = Number(lat2);
  const nLon2 = Number(lon2);

  if (isNaN(nLat1) || isNaN(nLon1) || isNaN(nLat2) || isNaN(nLon2)) {
    return null;
  }

  const R = 6371; 
  const dLat = ((nLat2 - nLat1) * Math.PI) / 180;
  const dLon = ((nLon2 - nLon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((nLat1 * Math.PI) / 180) *
      Math.cos((nLat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;

  return Math.round(distance * 10) / 10;
}

export async function getNearbyMandisForCrop(params) {
  const { commodity, farmerDistrict, farmerCoords, maxDistanceKm = 150 } = params;

  if (!commodity) {
    throw new Error('Commodity parameter is required');
  }

  let referenceLat = null;
  let referenceLon = null;

  if (farmerCoords && farmerCoords.lat && farmerCoords.lon) {
    referenceLat = farmerCoords.lat;
    referenceLon = farmerCoords.lon;
  } else if (farmerDistrict) {
    const cleanDist = String(farmerDistrict).toLowerCase().trim().replace(/[-\s]/g, '_');
    const districtPoint = DISTRICT_COORDS[cleanDist];
    if (districtPoint) {
      referenceLat = districtPoint.lat;
      referenceLon = districtPoint.lon;
    }
  }

  const pricesResult = await getLatestMarketPrices({ commodity });

  const mandisWithDistance = pricesResult.prices.map((priceRecord) => {
    const mandiMeta = findMandi(priceRecord.mandiId);
    let distanceKm = null;

    if (referenceLat && referenceLon && mandiMeta && mandiMeta.coordinates) {
      distanceKm = calculateHaversineDistanceKm(
        referenceLat,
        referenceLon,
        mandiMeta.coordinates.lat,
        mandiMeta.coordinates.lon
      );
    }

    return {
      ...priceRecord,
      mandiAddress: mandiMeta ? mandiMeta.address : '',
      contactPhone: mandiMeta ? mandiMeta.contactPhone : '',
      distanceKm,
      hasReliableDistance: distanceKm !== null,
    };
  });

  mandisWithDistance.sort((a, b) => {
    if (a.distanceKm !== null && b.distanceKm !== null) {
      return a.distanceKm - b.distanceKm;
    }
    if (a.distanceKm !== null) return -1;
    if (b.distanceKm !== null) return 1;
    return b.modalPrice - a.modalPrice;
  });

  return {
    success: true,
    commodity,
    farmerDistrict: farmerDistrict || null,
    referenceCoordsAvailable: referenceLat !== null,
    mandis: mandisWithDistance,
  };
}

export function compareMandiOptions(params) {
  if (!params || !Array.isArray(params.mandiOptions) || params.mandiOptions.length === 0) {
    throw new Error('At least one mandi option is required for market comparison');
  }

  const {
    commodity = 'commodity',
    commodityName = '',
    quantityQuintals,
    mandiOptions,
    estimatedTransportPerKmRate = 35,
  } = params;

  if (!quantityQuintals || Number(quantityQuintals) <= 0) {
    throw new Error('Quantity in quintals must be a positive number');
  }

  const parsedQty = Number(quantityQuintals);

  const evaluatedOptions = mandiOptions.map((opt, index) => {
    const mandiMeta = findMandi(opt.mandiId);
    let transportCost = opt.transportCost;

    let isTransportEstimatedFromDistance = false;
    if ((transportCost === undefined || transportCost === null || transportCost === '') && opt.distanceKm) {
      transportCost = Math.round(Number(opt.distanceKm) * estimatedTransportPerKmRate);
      isTransportEstimatedFromDistance = true;
    }

    const netResult = calculateNetReturn({
      commodity,
      commodityName: commodityName || opt.commodityName || commodity,
      mandiId: opt.mandiId || `mandi_${index + 1}`,
      mandiName: opt.mandiName || (mandiMeta ? mandiMeta.name : `Mandi ${index + 1}`),
      quantityQuintals: parsedQty,
      pricePerQuintal: opt.pricePerQuintal || opt.modalPrice,
      transportCost: transportCost || 0,
      loadingUnloadingCost: opt.loadingUnloadingCost || 0,
      labourHandlingCost: opt.labourHandlingCost || 0,
      marketFeesDeductions: opt.marketFeesDeductions || 0,
      otherExpenses: opt.otherExpenses || 0,
      priceSource: opt.priceSource || 'modal_price',
    });

    return {
      ...netResult,
      distanceKm: opt.distanceKm !== undefined ? opt.distanceKm : null,
      isTransportEstimatedFromDistance,
      freshnessStatus: opt.freshnessStatus || 'LATEST_AVAILABLE',
      marketDate: opt.marketDate || null,
    };
  });

  evaluatedOptions.sort((a, b) => b.estimatedNetReturn - a.estimatedNetReturn);

  const bestOption = evaluatedOptions[0];
  const secondOption = evaluatedOptions.length > 1 ? evaluatedOptions[1] : null;

  let decisionRationale = '';
  let warningNotices = [];

  if (secondOption) {
    const netReturnDiff = Math.round((bestOption.estimatedNetReturn - secondOption.estimatedNetReturn) * 100) / 100;
    const priceDiff = Math.round((bestOption.pricePerQuintal - secondOption.pricePerQuintal) * 100) / 100;
    const transportDiff = Math.round((bestOption.expensesBreakdown.transportCost.amount - secondOption.expensesBreakdown.transportCost.amount) * 100) / 100;

    if (priceDiff > 0 && transportDiff <= 0) {
      decisionRationale = `${bestOption.mandiName} provides the highest return (+₹${netReturnDiff.toLocaleString('en-IN')}) due to higher market prices (+₹${priceDiff}/q) and equal or lower transport expenses.`;
    } else if (priceDiff <= 0 && transportDiff < 0) {
      decisionRationale = `Even though ${secondOption.mandiName} offers ₹${Math.abs(priceDiff)}/q higher price, ${bestOption.mandiName} yields +₹${netReturnDiff.toLocaleString('en-IN')} higher net return because transport savings (₹${Math.abs(transportDiff).toLocaleString('en-IN')}) outweigh the price difference.`;
    } else {
      decisionRationale = `${bestOption.mandiName} yields the highest net return (+₹${netReturnDiff.toLocaleString('en-IN')} more than ${secondOption.mandiName}) after accounting for all transport and marketing deductions.`;
    }
  } else {
    decisionRationale = `${bestOption.mandiName} yields an estimated net return of ₹${bestOption.estimatedNetReturn.toLocaleString('en-IN')} (₹${bestOption.netReturnPerQuintal}/q).`;
  }

  evaluatedOptions.forEach((opt) => {
    if (opt.freshnessStatus === 'STALE' || opt.freshnessStatus === 'DELAYED') {
      warningNotices.push(
        `Notice for ${opt.mandiName}: The reported price is ${opt.freshnessStatus.toLowerCase()} (dated ${opt.marketDate || 'previous days'}). Confirm today's auction rate before loading transport.`
      );
    }
  });

  return {
    success: true,
    commodity,
    quantityQuintals: parsedQty,
    optionsCount: evaluatedOptions.length,
    bestOptionMandiId: bestOption.mandiId,
    bestOptionMandiName: bestOption.mandiName,
    recommendedOption: bestOption,
    decisionRationale,
    warningNotices,
    rankedOptions: evaluatedOptions,
    comparedAt: new Date().toISOString(),
  };
}

import MandiPrice from '../models/MandiPrice.js';
import { generateBaselineMandiRecords } from '../data/historicalMandiRecords.js';
import { findCommodity, COMMODITY_REGISTRY } from '../data/commodityRegistry.js';
import { findMandi, GUJARAT_MANDIS } from '../data/gujaratMandis.js';

const marketCache = new Map();
const CACHE_TTL_MS = 10 * 60 * 1000; 

export function evaluateFreshness(marketDateStr, referenceDate = new Date()) {
  if (!marketDateStr) return 'SOURCE_UNAVAILABLE';
  const marketDate = new Date(marketDateStr + 'T18:00:00Z'); 
  if (isNaN(marketDate.getTime())) return 'SOURCE_UNAVAILABLE';

  const diffMs = referenceDate.getTime() - marketDate.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);

  if (diffHours <= 28) {
    return 'LATEST_AVAILABLE';
  } else if (diffHours <= 76) {
    return 'DELAYED';
  } else {
    return 'STALE';
  }
}

export async function seedBaselinePricesIfNeeded() {
  try {
    const count = await MandiPrice.countDocuments();
    if (count === 0) {
      console.log('Seeding baseline Gujarat APMC price records into MongoDB...');
      const records = generateBaselineMandiRecords();
      await MandiPrice.insertMany(records, { ordered: false });
      console.log(`Successfully seeded ${records.length} baseline APMC price records.`);
    }
  } catch (error) {
    
    if (error.code !== 11000) {
      console.warn('Baseline price seeding notice:', error.message);
    }
  }
}

export async function getLatestMarketPrices(filters = {}) {
  const { commodity, district, mandiId, freshness, sortBy = 'date' } = filters;
  const cacheKey = `prices_${commodity || 'all'}_${district || 'all'}_${mandiId || 'all'}_${freshness || 'all'}_${sortBy}`;

  const cached = marketCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
    return { ...cached.data, fromCache: true };
  }

  await seedBaselinePricesIfNeeded();

  const query = {};
  if (commodity) {
    query.commodity = String(commodity).toLowerCase().trim();
  }
  if (district) {
    query.district = String(district).toLowerCase().trim();
  }
  if (mandiId) {
    query.mandiId = String(mandiId).toLowerCase().trim();
  }

  const pipeline = [
    { $match: query },
    { $sort: { marketDate: -1, modalPrice: -1 } },
    {
      $group: {
        _id: { commodity: '$commodity', mandiId: '$mandiId' },
        doc: { $first: '$$ROOT' },
      },
    },
    { $replaceRoot: { newRoot: '$doc' } },
  ];

  if (sortBy === 'price_desc') {
    pipeline.push({ $sort: { modalPrice: -1 } });
  } else if (sortBy === 'price_asc') {
    pipeline.push({ $sort: { modalPrice: 1 } });
  } else {
    pipeline.push({ $sort: { marketDate: -1, modalPrice: -1 } });
  }

  const rawRecords = await MandiPrice.aggregate(pipeline);

  const enriched = rawRecords.map((r) => {
    const liveFreshness = evaluateFreshness(r.marketDate);
    const commMeta = findCommodity(r.commodity);
    const mandiMeta = findMandi(r.mandiId);

    return {
      _id: r._id,
      commodity: r.commodity,
      commodityName: commMeta ? commMeta.name : r.commodity,
      commodityNameGu: commMeta ? commMeta.nameGu : r.commodity,
      commodityNameHi: commMeta ? commMeta.nameHi : r.commodity,
      variety: r.variety,
      state: r.state,
      district: r.district,
      mandiId: r.mandiId,
      mandiName: r.mandiName,
      mandiNameGu: mandiMeta ? mandiMeta.nameGu : r.mandiName,
      mandiNameHi: mandiMeta ? mandiMeta.nameHi : r.mandiName,
      marketDate: r.marketDate,
      minPrice: r.minPrice,
      maxPrice: r.maxPrice,
      modalPrice: r.modalPrice,
      arrivalQuantity: r.arrivalQuantity,
      arrivalUnit: r.arrivalUnit,
      priceUnit: r.priceUnit,
      source: r.source,
      sourceUrl: r.sourceUrl,
      originalUpdateDate: r.originalUpdateDate,
      retrievedAt: r.retrievedAt,
      freshnessStatus: liveFreshness,
      coordinates: mandiMeta ? mandiMeta.coordinates : null,
    };
  });

  const filtered = freshness
    ? enriched.filter((r) => r.freshnessStatus.toLowerCase() === freshness.toLowerCase())
    : enriched;

  const result = {
    count: filtered.length,
    prices: filtered,
    retrievedAt: new Date().toISOString(),
    fromCache: false,
  };

  marketCache.set(cacheKey, { data: result, timestamp: Date.now() });
  return result;
}

export async function getHistoricalTrends(commodityId, mandiId, days = 30) {
  if (!commodityId || !mandiId) {
    throw new Error('Both commodity and mandiId are required for price trend analysis');
  }

  const cleanCommodity = String(commodityId).toLowerCase().trim();
  const cleanMandiId = String(mandiId).toLowerCase().trim();
  const daysInt = Math.min(90, Math.max(7, parseInt(days, 10) || 30));

  await seedBaselinePricesIfNeeded();

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - daysInt);
  const cutoffStr = cutoff.toISOString().split('T')[0];

  const records = await MandiPrice.find({
    commodity: cleanCommodity,
    mandiId: cleanMandiId,
    marketDate: { $gte: cutoffStr },
  })
    .sort({ marketDate: 1 })
    .lean();

  if (records.length === 0) {
    return {
      success: true,
      commodity: cleanCommodity,
      mandiId: cleanMandiId,
      daysRequested: daysInt,
      hasSufficientData: false,
      message: 'No historical market records found for the requested period and market.',
      records: [],
      stats: null,
      missingDates: [],
    };
  }

  let minPeriodPrice = Infinity;
  let maxPeriodPrice = -Infinity;
  let sumModal = 0;

  const series = records.map((rec) => {
    if (rec.minPrice < minPeriodPrice) minPeriodPrice = rec.minPrice;
    if (rec.maxPrice > maxPeriodPrice) maxPeriodPrice = rec.maxPrice;
    sumModal += rec.modalPrice;

    return {
      marketDate: rec.marketDate,
      modalPrice: rec.modalPrice,
      minPrice: rec.minPrice,
      maxPrice: rec.maxPrice,
      arrivalQuantity: rec.arrivalQuantity,
      freshnessStatus: evaluateFreshness(rec.marketDate),
    };
  });

  const averageModalPrice = Math.round(sumModal / series.length);
  const startPrice = series[0].modalPrice;
  const latestPrice = series[series.length - 1].modalPrice;
  const priceDelta = latestPrice - startPrice;
  const percentageChange = startPrice > 0 ? Math.round((priceDelta / startPrice) * 1000) / 10 : 0;

  let trendDirection = 'STABLE';
  if (percentageChange >= 0.5) {
    trendDirection = 'UP';
  } else if (percentageChange <= -0.5) {
    trendDirection = 'DOWN';
  }

  const existingDateSet = new Set(series.map((s) => s.marketDate));
  const missingDates = [];
  const startObj = new Date(series[0].marketDate);
  const endObj = new Date(series[series.length - 1].marketDate);

  for (let d = new Date(startObj); d <= endObj; d.setDate(d.getDate() + 1)) {
    const curIso = d.toISOString().split('T')[0];
    if (!existingDateSet.has(curIso)) {
      missingDates.push({
        date: curIso,
        dayOfWeek: d.toLocaleDateString('en-US', { weekday: 'short' }),
        reason: d.getDay() === 0 ? 'Sunday APMC closure' : 'Trading holiday / no recorded auction',
      });
    }
  }

  const commMeta = findCommodity(cleanCommodity);
  const mandiMeta = findMandi(cleanMandiId);

  return {
    success: true,
    commodity: cleanCommodity,
    commodityName: commMeta ? commMeta.name : cleanCommodity,
    commodityNameGu: commMeta ? commMeta.nameGu : cleanCommodity,
    commodityNameHi: commMeta ? commMeta.nameHi : cleanCommodity,
    mandiId: cleanMandiId,
    mandiName: mandiMeta ? mandiMeta.name : cleanMandiId,
    mandiNameGu: mandiMeta ? mandiMeta.nameGu : cleanMandiId,
    mandiNameHi: mandiMeta ? mandiMeta.nameHi : cleanMandiId,
    daysRequested: daysInt,
    recordsCount: series.length,
    hasSufficientData: series.length >= 3,
    startDate: series[0].marketDate,
    latestDate: series[series.length - 1].marketDate,
    stats: {
      startPrice,
      latestPrice,
      priceDelta,
      percentageChange,
      trendDirection, 
      minPeriodPrice,
      maxPeriodPrice,
      averageModalPrice,
      unit: '₹/quintal',
    },
    missingDatesCount: missingDates.length,
    missingDates,
    series,
    nonForecastNotice:
      'Past performance notice: This price movement reflects historical APMC auction records. Historical market trends do not represent a guaranteed future price forecast or financial promise.',
  };
}

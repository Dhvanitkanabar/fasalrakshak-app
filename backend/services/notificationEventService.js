import crypto from 'crypto';
import mongoose from 'mongoose';
import Kisan from '../models/Kisan.js';
import Scan from '../models/Scan.js';
import SoilReport from '../models/SoilReport.js';
import SchemeApplication from '../models/SchemeApplication.js';
import MarketWatchlist from '../models/MarketWatchlist.js';
import MandiPrice from '../models/MandiPrice.js';
import HarvestRecord from '../models/HarvestRecord.js';
import StorageInventory from '../models/StorageInventory.js';
import NotificationEvent from '../models/NotificationEvent.js';
import { getSchemeById } from '../data/governmentSchemes.js';
import { fetchHyperlocalWeather, evaluateCropRisk } from './cropRiskEngine.js';
import { evaluateFreshness, seedBaselinePricesIfNeeded } from './marketDataService.js';
import { evaluateStorageSuitability } from './storageAdvisorEngine.js';
import { getOrInitializePreferences } from './communicationConsentService.js';
import { getTemplateByKey, renderAllLanguages } from './communicationTemplateService.js';
import { orchestrateNotificationEvent } from './notificationOrchestrator.js';

const SEVERITY_PRIORITY = {
  CRITICAL: 5,
  HIGH: 4,
  MEDIUM: 3,
  LOW: 2,
  INFORMATIONAL: 1,
};

function buildDedupKey(kisanId, eventType, resourceType, resourceId, discriminator = '') {
  return `${kisanId}_${eventType}_${resourceType || 'none'}_${resourceId || 'none'}_${discriminator}`
    .toLowerCase()
    .replace(/\s+/g, '_');
}

export async function createAndProcessNotificationEvent(kisanId, eventInput = {}, options = {}) {
  const {
    eventType,
    sourceModule,
    category,
    severity = 'MEDIUM',
    resourceType = '',
    resourceId = '',
    cropOrCommodity = '',
    mandiName = '',
    templateKey = '',
    templateParams = {},
    localizedContentOverride = null,
    deepLink = { screen: 'Home', params: {} },
    dedupDiscriminator = '',
    idempotencyKey = '',
    cooldownHoursOverride = null,
    expiresInHours = 168,
    metadata = {},
    channels,
  } = eventInput;

  if (!eventType || !sourceModule || !category) {
    throw new Error('eventType, sourceModule, and category are required for NotificationEvent');
  }

  if (idempotencyKey) {
    const existingByIdem = await NotificationEvent.findOne({ idempotencyKey }).lean();
    if (existingByIdem) {
      return { created: false, idempotentHit: true, event: existingByIdem, deliveries: [] };
    }
  }

  const { kisan, preferences: pref } = await getOrInitializePreferences(kisanId);
  const cooldownHours =
    cooldownHoursOverride !== null
      ? Number(cooldownHoursOverride)
      : pref.frequencyControls?.cooldownHours ?? 6;

  const dedupKey = buildDedupKey(kisanId, eventType, resourceType, resourceId, dedupDiscriminator);

  if (!options.bypassDedup && cooldownHours > 0) {
    const windowStart = new Date(Date.now() - cooldownHours * 60 * 60 * 1000);
    const recentSimilar = await NotificationEvent.findOne({
      kisanId,
      dedupKey,
      eventTimestamp: { $gte: windowStart },
      overallStatus: { $ne: 'EXPIRED' },
    }).lean();

    if (recentSimilar) {
      return {
        created: false,
        deduplicated: true,
        cooldownHours,
        existingEventId: recentSimilar._id,
        event: recentSimilar,
        deliveries: [],
      };
    }
  }

  if ((SEVERITY_PRIORITY[severity] || 0) < SEVERITY_PRIORITY.CRITICAL) {
    const dayStart = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recentCount = await NotificationEvent.countDocuments({
      kisanId,
      eventTimestamp: { $gte: dayStart },
      severity: { $ne: 'CRITICAL' },
    });
    const dailyCap = pref.frequencyControls?.maxDailyNonCritical ?? 6;
    if (!options.bypassFrequencyCap && recentCount >= dailyCap) {
      return {
        created: false,
        rateCapped: true,
        reason: `Daily non-critical notification limit (${dailyCap}) reached`,
        deliveries: [],
      };
    }
  }

  let localizedContent = localizedContentOverride;
  if (!localizedContent && templateKey) {
    const template = await getTemplateByKey(templateKey);
    if (template) {
      localizedContent = renderAllLanguages(template, templateParams);
    }
  }

  if (!localizedContent) {
    throw new Error('Valid templateKey or localizedContentOverride (en, hi, gu) is required');
  }

  const eligibleChannels =
    Array.isArray(channels) && channels.length > 0
      ? channels
      : [
          ...(pref.channelPreferences?.push?.enabled !== false ? ['push'] : []),
          ...(pref.preferredPrimaryChannel && pref.preferredPrimaryChannel !== 'push'
            ? [pref.preferredPrimaryChannel]
            : []),
        ];

  const uniqueChannels = [...new Set(eligibleChannels.length ? eligibleChannels : ['push'])];
  const expiresAt = eventInput.expiresAt
    ? new Date(eventInput.expiresAt)
    : new Date(Date.now() + expiresInHours * 60 * 60 * 1000);

  const eventDoc = await NotificationEvent.create({
    kisanId,
    eventType,
    sourceModule,
    category,
    severity,
    resourceType,
    resourceId: String(resourceId || ''),
    cropOrCommodity,
    mandiName,
    templateKey,
    templateParams,
    dedupKey,
    ...(idempotencyKey ? { idempotencyKey } : {}),
    preferredLanguage: pref.preferredLanguage || kisan.preferredLanguage || 'gu',
    localizedContent,
    deepLink,
    eligibleChannels: uniqueChannels,
    overallStatus: 'CREATED',
    expiresAt,
    metadata,
  });

  if (options.skipDispatch) {
    return { created: true, event: eventDoc, deliveries: [] };
  }

  const dispatchOutcome = await orchestrateNotificationEvent(eventDoc, options);
  return {
    created: true,
    event: dispatchOutcome.event,
    deliveries: dispatchOutcome.deliveries,
    deferredByQuietHours: Boolean(dispatchOutcome.deferredByQuietHours),
  };
}

export async function evaluateCropAndWeatherEvents(kisanId, options = {}) {
  const kisan = await Kisan.findById(kisanId).lean();
  if (!kisan) return [];

  const generated = [];
  const weather = options.weatherOverride || (await fetchHyperlocalWeather(kisan.district || 'ahmedabad'));

  for (const crop of kisan.activeCrops || []) {
    const riskEval = evaluateCropRisk({
      cropRecord: crop,
      farmerDistrict: kisan.district || 'Ahmedabad',
      farmerTaluka: kisan.taluka || '',
      weatherData: weather,
    });

    const urgentRisks = (riskEval.risks || []).filter((r) => ['high', 'critical'].includes(r.riskLevel));
    for (const r of urgentRisks) {
      const sev = r.riskLevel === 'critical' ? 'CRITICAL' : 'HIGH';
      const outcome = await createAndProcessNotificationEvent(
        kisanId,
        {
          eventType: r.riskCategory === 'SEVERE_WEATHER' ? 'SEVERE_WEATHER_WARNING' : 'CROP_HIGH_RISK_DISEASE',
          sourceModule: 'crop',
          category: r.riskCategory === 'SEVERE_WEATHER' ? 'weatherAlerts' : 'pestDiseaseAlerts',
          severity: sev,
          resourceType: 'Crop',
          resourceId: String(crop.cropId || crop._id || crop.cropName),
          cropOrCommodity: crop.cropName,
          templateKey: r.riskCategory === 'SEVERE_WEATHER' ? 'severe_weather_warning' : 'crop_disease_risk_alert',
          templateParams: {
            cropName: crop.cropName,
            riskLevel: r.riskLevel.toUpperCase(),
            advisoryNote: r.recommendedAction?.en || '',
            district: kisan.district || 'Gujarat',
            condition: r.riskTitle?.en || 'Severe Weather',
            recommendedAction: r.recommendedAction?.en || 'Monitor field closely.',
          },
          deepLink: {
            screen: 'CropIntelligence',
            params: { initialCropId: crop.cropId || crop._id },
          },
          dedupDiscriminator: r.riskCategory || r.riskLevel,
          metadata: { sourceCitation: r.source, classification: r.classification },
        },
        options
      );
      generated.push(outcome);
    }
  }

  const latestDeficientSoil = await SoilReport.findOne({
    kisanId,
    status: { $in: ['Deficient', 'Moderate'] },
  })
    .sort({ createdAt: -1 })
    .lean();

  if (latestDeficientSoil && Array.isArray(latestDeficientSoil.deficiencies) && latestDeficientSoil.deficiencies.length > 0) {
    const criticalDef = latestDeficientSoil.deficiencies.find(
      (d) => /critical|high|low/i.test(d.severity || '')
    ) || latestDeficientSoil.deficiencies[0];

    const outcome = await createAndProcessNotificationEvent(
      kisanId,
      {
        eventType: 'NUTRIENT_DEFICIENCY_CRITICAL',
        sourceModule: 'soil',
        category: 'pestDiseaseAlerts',
        severity: latestDeficientSoil.status === 'Deficient' ? 'HIGH' : 'MEDIUM',
        resourceType: 'SoilReport',
        resourceId: String(latestDeficientSoil._id),
        cropOrCommodity: latestDeficientSoil.crop || 'General',
        templateKey: 'nutrient_deficiency_critical',
        templateParams: {
          cropName: latestDeficientSoil.crop || 'Field Crop',
          nutrientName: criticalDef.nutrient || 'Nitrogen (N)',
          soilScore: latestDeficientSoil.score,
        },
        deepLink: { screen: 'SoilReport', params: {} },
        cooldownHoursOverride: 24,
      },
      options
    );
    generated.push(outcome);
  }

  const criticalScan = await Scan.findOne({
    kisanId,
    healthStatus: 'diseased',
    severity: { $in: ['high', 'critical'] },
  })
    .sort({ scannedAt: -1 })
    .lean();

  if (criticalScan) {
    const outcome = await createAndProcessNotificationEvent(
      kisanId,
      {
        eventType: 'CROP_HIGH_RISK_DISEASE',
        sourceModule: 'scan',
        category: 'pestDiseaseAlerts',
        severity: criticalScan.severity === 'critical' ? 'CRITICAL' : 'HIGH',
        resourceType: 'Scan',
        resourceId: String(criticalScan._id),
        cropOrCommodity: criticalScan.cropName || criticalScan.crop || 'Crop',
        templateKey: 'crop_disease_risk_alert',
        templateParams: {
          cropName: criticalScan.cropName || criticalScan.crop || 'Crop',
          riskLevel: `${String(criticalScan.severity || 'HIGH').toUpperCase()} (${criticalScan.diseaseName || criticalScan.disease})`,
          advisoryNote: criticalScan.treatment || 'Consult KVK agronomy advisory.',
        },
        deepLink: { screen: 'History', params: { scanId: String(criticalScan._id) } },
        cooldownHoursOverride: 12,
      },
      options
    );
    generated.push(outcome);
  }

  return generated;
}

export async function evaluateSchemeEvents(kisanId, options = {}) {
  const apps = await SchemeApplication.find({ kisanId, isSaved: true }).lean();
  const generated = [];

  for (const app of apps) {
    const scheme = getSchemeById(app.schemeId);
    const incompleteDocs = (app.checklist || []).filter((c) => !c.isCompleted).length;

    if (app.applicationStatus === 'not_started' || app.applicationStatus === 'documents_ready' || incompleteDocs > 0) {
      const outcome = await createAndProcessNotificationEvent(
        kisanId,
        {
          eventType: incompleteDocs > 0 ? 'SCHEME_MISSING_INFO' : 'SCHEME_DEADLINE_REMINDER',
          sourceModule: 'scheme',
          category: 'govtSchemesAlerts',
          severity: 'MEDIUM',
          resourceType: 'SchemeApplication',
          resourceId: String(app._id),
          cropOrCommodity: app.schemeName,
          templateKey: 'scheme_deadline_reminder',
          templateParams: {
            schemeName: scheme?.name || app.schemeName,
            statusLabel: app.applicationStatus,
            actionRequired:
              incompleteDocs > 0
                ? `${incompleteDocs} required document checklist item(s) still pending before portal submission.`
                : `Check seasonal application window on official portal before deadline closes.`,
          },
          deepLink: { screen: 'SchemeDetail', params: { schemeId: app.schemeId } },
          cooldownHoursOverride: 48,
        },
        options
      );
      generated.push(outcome);
    }
  }
  return generated;
}

export async function emitInputVerificationNotification(kisanId, verificationRecord, options = {}) {
  if (!verificationRecord) return null;
  const st = verificationRecord.verificationStatus;
  const isMismatch = st === 'INFORMATION_MISMATCH' || st === 'MISMATCH_FOUND';
  const severity = isMismatch ? 'HIGH' : st === 'NOT_FOUND' ? 'MEDIUM' : 'INFORMATIONAL';

  return createAndProcessNotificationEvent(
    kisanId,
    {
      eventType: 'INPUT_VERIFICATION_UPDATE',
      sourceModule: 'input',
      category: 'inputVerificationAlerts',
      severity,
      resourceType: 'InputVerification',
      resourceId: String(verificationRecord._id),
      cropOrCommodity: verificationRecord.productName,
      templateKey: 'input_verification_update',
      templateParams: {
        productName: verificationRecord.productName,
        verificationStatus: st,
        guidanceNote:
          isMismatch
            ? 'Registration discrepancy detected! Do not open seal blindly; consider reporting to District Agriculture Officer (DAO).'
            : st === 'NOT_FOUND'
            ? 'Not found in bundled reference subset; verify CIBRC/FCO credentials physically before use.'
            : 'Credentials match reference registry metadata. Keep original purchase bill safe.',
      },
      deepLink: { screen: 'InputVerification', params: { verificationId: String(verificationRecord._id) } },
      cooldownHoursOverride: 1,
    },
    options
  );
}

export async function evaluateMarketWatchlistEvents(kisanId, options = {}) {
  await seedBaselinePricesIfNeeded();
  const watchlist = await MarketWatchlist.find({ kisanId, active: true }).lean();
  const generated = [];

  for (const item of watchlist) {
    const latestPriceDoc = await MandiPrice.findOne({
      commodity: item.commodity,
      mandiId: item.mandiId,
    })
      .sort({ marketDate: -1 })
      .lean();

    if (!latestPriceDoc) continue;

    const freshnessStatus = evaluateFreshness(latestPriceDoc.marketDate);
    const targetReached =
      item.condition === 'BELOW'
        ? latestPriceDoc.modalPrice <= item.targetPrice
        : latestPriceDoc.modalPrice >= item.targetPrice;

    if (targetReached && freshnessStatus !== 'SOURCE_UNAVAILABLE') {
      const outcome = await createAndProcessNotificationEvent(
        kisanId,
        {
          eventType: 'MANDI_PRICE_THRESHOLD_REACHED',
          sourceModule: 'market',
          category: 'mandiPriceAlerts',
          severity: 'HIGH',
          resourceType: 'MarketWatchlist',
          resourceId: String(item._id),
          cropOrCommodity: item.commodityName || item.commodity,
          mandiName: item.mandiName,
          templateKey: 'mandi_price_threshold_alert',
          templateParams: {
            commodity: item.commodityName || item.commodity,
            mandiName: item.mandiName,
            currentPrice: latestPriceDoc.modalPrice,
            targetPrice: item.targetPrice,
          },
          deepLink: {
            screen: 'MarketWatchlist',
            params: { commodity: item.commodity, mandiId: item.mandiId },
          },
          dedupDiscriminator: `${latestPriceDoc.marketDate}_${latestPriceDoc.modalPrice}`,
          cooldownHoursOverride: 12,
        },
        options
      );
      generated.push(outcome);
    } else if (freshnessStatus === 'STALE' || freshnessStatus === 'SOURCE_UNAVAILABLE') {
      const outcome = await createAndProcessNotificationEvent(
        kisanId,
        {
          eventType: 'MANDI_FRESHNESS_WARNING',
          sourceModule: 'market',
          category: 'mandiPriceAlerts',
          severity: 'LOW',
          resourceType: 'MarketWatchlist',
          resourceId: String(item._id),
          cropOrCommodity: item.commodityName || item.commodity,
          mandiName: item.mandiName,
          templateKey: 'mandi_freshness_warning',
          templateParams: {
            commodity: item.commodityName || item.commodity,
            mandiName: item.mandiName,
            freshnessStatus,
          },
          deepLink: { screen: 'CropPriceDiscovery', params: { commodity: item.commodity } },
          dedupDiscriminator: freshnessStatus,
          cooldownHoursOverride: 24,
        },
        options
      );
      generated.push(outcome);
    }
  }

  return generated;
}

export async function evaluateStorageEvents(kisanId, options = {}) {
  const generated = [];

  const harvests = await HarvestRecord.find({ kisanId, availableQuantityQuintals: { $gt: 0 } }).lean();
  for (const h of harvests) {
    if (h.moisturePercentage === null || h.moisturePercentage === undefined) continue;
    const evaluation = evaluateStorageSuitability({
      cropId: h.cropId || h.cropName,
      moisturePercentage: h.moisturePercentage,
    });
    const mStatus = evaluation.moistureEvaluation?.status;
    if (mStatus === 'CRITICAL_HAZARD' || mStatus === 'BORDERLINE_EXCESS') {
      const outcome = await createAndProcessNotificationEvent(
        kisanId,
        {
          eventType: 'STORAGE_MOISTURE_CRITICAL',
          sourceModule: 'storage',
          category: 'storageAlerts',
          severity: mStatus === 'CRITICAL_HAZARD' ? 'CRITICAL' : 'HIGH',
          resourceType: 'HarvestRecord',
          resourceId: String(h._id),
          cropOrCommodity: h.cropName,
          templateKey: 'storage_moisture_hazard',
          templateParams: {
            cropName: h.cropName,
            moisturePercent: h.moisturePercentage,
            safeLimitPercent: evaluation.moistureEvaluation?.safeThreshold || 'Safe limit',
          },
          deepLink: { screen: 'SmartStorageAdvisor', params: { cropId: h.cropId } },
          dedupDiscriminator: `${mStatus}_${h.moisturePercentage}`,
          cooldownHoursOverride: 12,
        },
        options
      );
      generated.push(outcome);
    }
  }

  const activeLots = await StorageInventory.find({
    kisanId,
    availableQuantityQuintals: { $gt: 0 },
    status: { $ne: 'COMPLETELY_DISPATCHED' },
  }).lean();

  const agingThresholdDays = options.agingThresholdDays ?? 75;
  for (const lot of activeLots) {
    const startTs = new Date(lot.intakeDate || lot.createdAt).getTime();
    const daysStored = Math.floor((Date.now() - startTs) / (1000 * 60 * 60 * 24));
    if (daysStored >= agingThresholdDays) {
      const outcome = await createAndProcessNotificationEvent(
        kisanId,
        {
          eventType: 'STORAGE_INVENTORY_AGING',
          sourceModule: 'storage',
          category: 'storageAlerts',
          severity: daysStored >= 90 ? 'HIGH' : 'MEDIUM',
          resourceType: 'StorageInventory',
          resourceId: String(lot._id),
          cropOrCommodity: lot.cropName,
          templateKey: 'storage_inventory_aging',
          templateParams: {
            cropName: lot.cropName,
            lotNumber: lot.lotNumber,
            daysStored,
            availableQuintals: lot.availableQuantityQuintals,
          },
          deepLink: { screen: 'StorageInventory', params: { inventoryId: String(lot._id) } },
          dedupDiscriminator: `age_${Math.floor(daysStored / 15)}`,
          cooldownHoursOverride: 48,
        },
        options
      );
      generated.push(outcome);
    }
  }

  return generated;
}

export async function emitProduceDispatchNotification(kisanId, dispatchResult, options = {}) {
  if (!dispatchResult?.inventory) return null;
  const inv = dispatchResult.inventory;
  const mov = dispatchResult.movement;

  return createAndProcessNotificationEvent(
    kisanId,
    {
      eventType: 'PRODUCE_DISPATCH_CONFIRMATION',
      sourceModule: 'storage',
      category: 'storageAlerts',
      severity: 'INFORMATIONAL',
      resourceType: 'StorageInventory',
      resourceId: String(inv._id),
      cropOrCommodity: inv.cropName,
      mandiName: mov?.destination || '',
      templateKey: 'produce_dispatch_confirmation',
      templateParams: {
        cropName: inv.cropName,
        dispatchedQuintals: mov?.quantityQuintals || 0,
        destination: mov?.destination || 'Mandi',
        remainingQuintals: inv.availableQuantityQuintals,
      },
      deepLink: { screen: 'StorageHistory', params: { inventoryId: String(inv._id) } },
      idempotencyKey: mov?._id ? `dispatch_${String(mov._id)}` : crypto.randomUUID(),
      cooldownHoursOverride: 0,
    },
    options
  );
}

export async function evaluateAllFarmerIntelligenceEvents(kisanId, options = {}) {
  const [crops, schemes, markets, storages] = await Promise.all([
    evaluateCropAndWeatherEvents(kisanId, options),
    evaluateSchemeEvents(kisanId, options),
    evaluateMarketWatchlistEvents(kisanId, options),
    evaluateStorageEvents(kisanId, options),
  ]);

  const all = [...crops, ...schemes, ...markets, ...storages];
  return {
    evaluatedAt: new Date().toISOString(),
    createdCount: all.filter((x) => x?.created).length,
    deduplicatedCount: all.filter((x) => x?.deduplicated).length,
    events: all,
  };
}

export async function getFarmerNotifications(kisanId, { page = 1, limit = 20, category, unreadOnly, severity } = {}) {
  const safePage = Math.max(1, Number(page) || 1);
  const safeLimit = Math.min(50, Math.max(1, Number(limit) || 20));
  const query = { kisanId };
  if (category) query.category = category;
  if (severity) query.severity = severity;
  if (unreadOnly === true || unreadOnly === 'true') query.isRead = false;

  const [notifications, total, unreadCount] = await Promise.all([
    NotificationEvent.find(query)
      .sort({ eventTimestamp: -1 })
      .skip((safePage - 1) * safeLimit)
      .limit(safeLimit)
      .lean(),
    NotificationEvent.countDocuments(query),
    NotificationEvent.countDocuments({ kisanId, isRead: false }),
  ]);

  return {
    notifications,
    unreadCount,
    pagination: {
      page: safePage,
      limit: safeLimit,
      total,
      totalPages: Math.max(1, Math.ceil(total / safeLimit)),
    },
  };
}

export async function getNotificationDetailsForFarmer(kisanId, notificationId) {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) return null;
  const event = await NotificationEvent.findOne({ _id: notificationId, kisanId }).lean();
  if (!event) return null;

  const deliveries = await (
    await import('../models/NotificationDelivery.js')
  ).default
    .find({ notificationEventId: event._id, kisanId })
    .sort({ createdAt: -1 })
    .lean();

  return { event, deliveries };
}

export async function markNotificationRead(kisanId, notificationId) {
  if (!mongoose.Types.ObjectId.isValid(notificationId)) return null;
  return NotificationEvent.findOneAndUpdate(
    { _id: notificationId, kisanId },
    { $set: { isRead: true, readAt: new Date() } },
    { new: true }
  ).lean();
}

export async function markAllNotificationsRead(kisanId) {
  const result = await NotificationEvent.updateMany(
    { kisanId, isRead: false },
    { $set: { isRead: true, readAt: new Date() } }
  );
  return { modifiedCount: result.modifiedCount || 0 };
}

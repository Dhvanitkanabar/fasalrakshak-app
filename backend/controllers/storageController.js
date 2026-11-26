import mongoose from 'mongoose';
import HarvestRecord from '../models/HarvestRecord.js';
import StorageInventory from '../models/StorageInventory.js';
import ProduceMovement from '../models/ProduceMovement.js';
import { evaluateStorageSuitability } from '../services/storageAdvisorEngine.js';
import { discoverStorageFacilities, getFacilityDetails } from '../services/storageFacilityService.js';
import { estimateTransportCost } from '../services/transportEstimatorService.js';
import { compareLogisticsOptions } from '../services/logisticsComparisonService.js';
import {
  intakeProduceToStorage,
  dispatchProduceFromStorage,
  getFarmerInventory,
  getFarmerMovementHistory,
} from '../services/inventoryTrackingService.js';
import { getStorageStandardForCrop, STORAGE_STANDARDS } from '../data/storageRegistry.js';
import { VEHICLE_CATEGORIES } from '../data/logisticsVehicleRegistry.js';
import { findCommodity } from '../data/commodityRegistry.js';
import {
  emitProduceDispatchNotification,
  createAndProcessNotificationEvent,
} from '../services/notificationEventService.js';

function normalizeToQuintals(quantity, unit) {
  const qty = Number(quantity);
  if (isNaN(qty) || qty <= 0) {
    throw new Error('Quantity must be a positive number');
  }
  switch (unit) {
    case 'tonne':
      return Math.round(qty * 10 * 100) / 100;
    case 'mann':
      return Math.round(qty * 0.2 * 100) / 100;
    case 'kg':
      return Math.round((qty / 100) * 100) / 100;
    case 'quintal':
    default:
      return Math.round(qty * 100) / 100;
  }
}

export async function createHarvestRecord(req, res) {
  try {
    const kisanId = req.user._id;
    const {
      cropId,
      cropName,
      variety = '',
      harvestedQuantity,
      unit = 'quintal',
      harvestDate,
      currentStorageLocation = 'Farm Yard',
      moisturePercentage = null,
      qualityCondition = 'FAQ',
      notes = '',
    } = req.body;

    if (!cropId || !harvestedQuantity || !harvestDate) {
      return res.status(400).json({
        success: false,
        message: 'Crop ID, harvested quantity, and harvest date are required',
      });
    }

    const cleanCropId = String(cropId).toLowerCase().trim();
    const commMeta = findCommodity(cleanCropId);
    const finalCropName = cropName || (commMeta ? commMeta.name : cleanCropId);

    const normalizedQuintals = normalizeToQuintals(harvestedQuantity, unit);

    const harvest = new HarvestRecord({
      kisanId,
      cropId: cleanCropId,
      cropName: finalCropName,
      variety: String(variety).trim(),
      harvestedQuantity: Number(harvestedQuantity),
      unit,
      quantityQuintals: normalizedQuintals,
      harvestDate: new Date(harvestDate),
      currentStorageLocation: String(currentStorageLocation).trim(),
      moisturePercentage: moisturePercentage !== null && moisturePercentage !== '' ? Number(moisturePercentage) : null,
      qualityCondition,
      storedQuantityQuintals: 0,
      dispatchedQuantityQuintals: 0,
      soldQuantityQuintals: 0,
      availableQuantityQuintals: normalizedQuintals,
      notes,
    });

    await harvest.save();

    if (harvest.moisturePercentage !== null && harvest.moisturePercentage !== undefined) {
      const suitability = evaluateStorageSuitability({
        cropId: harvest.cropId || harvest.cropName,
        moisturePercentage: harvest.moisturePercentage,
      });
      const mStatus = suitability?.moistureEvaluation?.status;
      if (mStatus === 'CRITICAL_HAZARD' || mStatus === 'BORDERLINE_EXCESS') {
        createAndProcessNotificationEvent(kisanId, {
          eventType: 'STORAGE_MOISTURE_CRITICAL',
          sourceModule: 'storage',
          category: 'storageAlerts',
          severity: mStatus === 'CRITICAL_HAZARD' ? 'CRITICAL' : 'HIGH',
          resourceType: 'HarvestRecord',
          resourceId: String(harvest._id),
          cropOrCommodity: harvest.cropName,
          templateKey: 'storage_moisture_hazard',
          templateParams: {
            cropName: harvest.cropName,
            moisturePercent: harvest.moisturePercentage,
            safeLimitPercent: suitability.moistureEvaluation?.safeThreshold || 'Safe limit',
          },
          deepLink: { screen: 'SmartStorageAdvisor', params: { cropId: harvest.cropId } },
          dedupDiscriminator: `${mStatus}_${harvest.moisturePercentage}`,
          cooldownHoursOverride: 12,
        }).catch(() => {});
      }
    }

    res.status(201).json({
      success: true,
      message: 'Harvest record registered successfully',
      harvest,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function getHarvestRecords(req, res) {
  try {
    const kisanId = req.user._id;
    const { cropId } = req.query;

    const query = { kisanId };
    if (cropId && cropId !== 'all') {
      query.cropId = String(cropId).toLowerCase().trim();
    }

    const records = await HarvestRecord.find(query).sort({ harvestDate: -1 }).lean();

    res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve harvest records',
      error: error.message,
    });
  }
}

export async function getHarvestRecordById(req, res) {
  try {
    const kisanId = req.user._id;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid harvest ID format' });
    }

    const record = await HarvestRecord.findOne({ _id: id, kisanId }).lean();
    if (!record) {
      return res.status(404).json({
        success: false,
        message: 'Harvest record not found or access unauthorized',
      });
    }

    res.status(200).json({
      success: true,
      record,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve harvest record',
    });
  }
}

export async function updateHarvestRecord(req, res) {
  try {
    const kisanId = req.user._id;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid harvest ID format' });
    }
    const {
      variety,
      currentStorageLocation,
      moisturePercentage,
      qualityCondition,
      notes,
    } = req.body;

    const harvest = await HarvestRecord.findOne({ _id: id, kisanId });
    if (!harvest) {
      return res.status(404).json({
        success: false,
        message: 'Harvest record not found or unauthorized',
      });
    }

    if (variety !== undefined) harvest.variety = String(variety).trim();
    if (currentStorageLocation !== undefined) harvest.currentStorageLocation = String(currentStorageLocation).trim();
    if (moisturePercentage !== undefined) {
      harvest.moisturePercentage = moisturePercentage !== null && moisturePercentage !== '' ? Number(moisturePercentage) : null;
    }
    if (qualityCondition !== undefined) harvest.qualityCondition = qualityCondition;
    if (notes !== undefined) harvest.notes = String(notes).trim();

    await harvest.save();

    res.status(200).json({
      success: true,
      message: 'Harvest record updated',
      harvest,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function deleteHarvestRecord(req, res) {
  try {
    const kisanId = req.user._id;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid harvest ID format' });
    }

    const activeInventory = await StorageInventory.findOne({
      harvestRecordId: id,
      kisanId,
    });

    if (activeInventory) {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete harvest record that has active stock allocated in storage inventory. Clear inventory first.',
      });
    }

    const deleted = await HarvestRecord.findOneAndDelete({ _id: id, kisanId });
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Harvest record not found or unauthorized',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Harvest record removed',
      deletedId: id,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete harvest record',
    });
  }
}

export async function getStorageRecommendation(req, res) {
  try {
    const result = evaluateStorageSuitability(req.body);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function getCropStorageStandard(req, res) {
  try {
    const { cropId } = req.params;
    const standard = getStorageStandardForCrop(cropId);
    if (!standard) {
      return res.status(404).json({
        success: false,
        message: `No post-harvest standards found for crop: ${cropId}`,
      });
    }

    res.status(200).json({
      success: true,
      standard,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

export async function getFacilities(req, res) {
  try {
    const { district, type, category, cropId, search, lat, lon } = req.query;
    const farmerDistrict = req.user ? req.user.district : district;
    const farmerCoords = lat && lon ? { lat: Number(lat), lon: Number(lon) } : null;

    const result = await discoverStorageFacilities({
      district,
      type,
      category,
      cropId,
      search,
      farmerDistrict,
      farmerCoords,
    });

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to discover storage facilities',
      error: error.message,
    });
  }
}

export async function getFacility(req, res) {
  try {
    const { id } = req.params;
    const farmerDistrict = req.user ? req.user.district : null;
    const facility = await getFacilityDetails(id, farmerDistrict);

    if (!facility) {
      return res.status(404).json({
        success: false,
        message: 'Storage facility not found',
      });
    }

    res.status(200).json({
      success: true,
      facility,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

export async function estimateTransport(req, res) {
  try {
    const farmerDistrict = req.user ? req.user.district : req.body.farmerDistrict;
    const result = estimateTransportCost({
      ...req.body,
      farmerDistrict,
    });
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function compareLogistics(req, res) {
  try {
    const result = compareLogisticsOptions(req.body);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function getVehicles(req, res) {
  try {
    res.status(200).json({
      success: true,
      count: VEHICLE_CATEGORIES.length,
      vehicles: VEHICLE_CATEGORIES,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
}

export async function intakeInventory(req, res) {
  try {
    const kisanId = req.user._id;
    const result = await intakeProduceToStorage(kisanId, req.body);
    res.status(201).json({
      success: true,
      message: 'Produce intake recorded in storage inventory',
      ...result,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function getInventory(req, res) {
  try {
    const kisanId = req.user._id;
    const inventory = await getFarmerInventory(kisanId, req.query);
    res.status(200).json({
      success: true,
      count: inventory.length,
      inventory,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve storage inventory',
      error: error.message,
    });
  }
}

export async function getInventoryById(req, res) {
  try {
    const kisanId = req.user._id;
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid inventory ID format' });
    }

    const item = await StorageInventory.findOne({ _id: id, kisanId }).lean();
    if (!item) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found or unauthorized',
      });
    }

    res.status(200).json({
      success: true,
      item,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve storage inventory item',
    });
  }
}

export async function dispatchInventory(req, res) {
  try {
    const kisanId = req.user._id;
    const result = await dispatchProduceFromStorage(kisanId, req.body);
    emitProduceDispatchNotification(kisanId, result).catch(() => {});
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function getMovements(req, res) {
  try {
    const kisanId = req.user._id;
    const movements = await getFarmerMovementHistory(kisanId, req.query);
    res.status(200).json({
      success: true,
      count: movements.length,
      movements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve movement transactions',
      error: error.message,
    });
  }
}

export async function getStorageDashboardSummary(req, res) {
  try {
    const kisanId = req.user._id;

    const [harvests, inventories, recentMovements] = await Promise.all([
      HarvestRecord.find({ kisanId }).sort({ harvestDate: -1 }).lean(),
      StorageInventory.find({ kisanId, status: { $ne: 'COMPLETELY_DISPATCHED' } }).lean(),
      ProduceMovement.find({ kisanId }).sort({ movementDate: -1 }).limit(5).lean(),
    ]);

    let totalHarvestedQtl = 0;
    let totalStoredQtl = 0;
    let totalAvailableQtl = 0;
    let totalDispatchedQtl = 0;

    harvests.forEach((h) => {
      totalHarvestedQtl += h.quantityQuintals || 0;
      totalStoredQtl += h.storedQuantityQuintals || 0;
      totalAvailableQtl += h.availableQuantityQuintals || 0;
      totalDispatchedQtl += h.dispatchedQuantityQuintals || 0;
    });

    res.status(200).json({
      success: true,
      metrics: {
        totalHarvestRecords: harvests.length,
        totalHarvestedQtl: Math.round(totalHarvestedQtl * 100) / 100,
        totalStoredQtl: Math.round(totalStoredQtl * 100) / 100,
        totalAvailableQtl: Math.round(totalAvailableQtl * 100) / 100,
        totalDispatchedQtl: Math.round(totalDispatchedQtl * 100) / 100,
        activeLotsCount: inventories.length,
      },
      harvests: harvests.slice(0, 5),
      activeInventories: inventories.slice(0, 5),
      recentMovements,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve storage dashboard summary',
      error: error.message,
    });
  }
}

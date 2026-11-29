import mongoose from 'mongoose';
import HarvestRecord from '../models/HarvestRecord.js';
import StorageInventory from '../models/StorageInventory.js';
import ProduceMovement from '../models/ProduceMovement.js';

export async function intakeProduceToStorage(kisanId, intakeData) {
  const {
    harvestRecordId,
    facilityId = null,
    facilityName = 'On-Farm Storage',
    facilityType = 'farm_storage',
    quantityQuintals,
    expectedDurationMonths = 3,
    monthlyStorageChargePerQuintal = 0,
    bagCount = null,
    notes = '',
  } = intakeData;

  const rawQty = Number(quantityQuintals);
  const qty = Math.round(rawQty * 100) / 100;
  if (isNaN(qty) || qty <= 0) {
    throw new Error('Intake quantity must be a positive number greater than 0');
  }

  if (!harvestRecordId || !mongoose.Types.ObjectId.isValid(harvestRecordId)) {
    throw new Error('Valid harvestRecordId is required');
  }

  const updatedHarvest = await HarvestRecord.findOneAndUpdate(
    {
      _id: harvestRecordId,
      kisanId,
      availableQuantityQuintals: { $gte: qty },
    },
    {
      $inc: {
        availableQuantityQuintals: -qty,
        storedQuantityQuintals: qty,
      },
    },
    { new: true }
  );

  if (!updatedHarvest) {
    const existingHarvest = await HarvestRecord.findOne({ _id: harvestRecordId, kisanId }).lean();
    if (!existingHarvest) {
      throw new Error('Harvest record not found or you are not authorized to access it');
    }
    throw new Error(
      `Cannot store more than available harvested quantity (Requested: ${qty}q, Available: ${existingHarvest.availableQuantityQuintals}q)`
    );
  }

  updatedHarvest.availableQuantityQuintals = Math.max(
    0,
    Math.round(updatedHarvest.availableQuantityQuintals * 100) / 100
  );
  updatedHarvest.storedQuantityQuintals = Math.round(updatedHarvest.storedQuantityQuintals * 100) / 100;
  await updatedHarvest.save();

  const dateStr = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  const lotNumber = `LOT-${updatedHarvest.cropId.toUpperCase().slice(0, 3)}-${dateStr}-${randomSuffix}`;

  let inventory;
  try {
    
    inventory = new StorageInventory({
      kisanId,
      harvestRecordId: updatedHarvest._id,
      cropId: updatedHarvest.cropId,
      cropName: updatedHarvest.cropName,
      variety: updatedHarvest.variety,
      facilityId,
      facilityName,
      facilityType,
      lotNumber,
      storedQuantityQuintals: qty,
      availableQuantityQuintals: qty,
      dispatchedQuantityQuintals: 0,
      expectedDurationMonths: Number(expectedDurationMonths) || 3,
      monthlyStorageChargePerQuintal: Number(monthlyStorageChargePerQuintal) || 0,
      bagCount: bagCount ? Number(bagCount) : null,
      status: 'ACTIVE',
      notes,
    });

    await inventory.save();
  } catch (err) {
    
    await HarvestRecord.findByIdAndUpdate(updatedHarvest._id, {
      $inc: { availableQuantityQuintals: qty, storedQuantityQuintals: -qty },
    }).catch(() => {});
    throw err;
  }

  const movement = new ProduceMovement({
    kisanId,
    inventoryId: inventory._id,
    harvestRecordId: updatedHarvest._id,
    cropId: updatedHarvest.cropId,
    cropName: updatedHarvest.cropName,
    movementType: 'INTAKE',
    quantityQuintals: qty,
    movementDate: new Date(),
    destination: facilityName,
    balanceAfterMovement: qty,
    notes: `Initial storage intake under lot ${lotNumber}`,
  });

  await movement.save();

  return {
    inventory,
    movement,
    updatedHarvestAvailable: updatedHarvest.availableQuantityQuintals,
  };
}

export async function dispatchProduceFromStorage(kisanId, dispatchData) {
  const {
    inventoryId,
    quantityQuintals,
    movementType = 'DISPATCH_TO_MANDI',
    destination,
    vehicleType = '',
    vehicleNumber = '',
    transportCost = 0,
    invoiceOrBillNumber = '',
    receiverName = '',
    notes = '',
  } = dispatchData;

  const rawQty = Number(quantityQuintals);
  const qty = Math.round(rawQty * 100) / 100;
  if (isNaN(qty) || qty <= 0) {
    throw new Error('Dispatch quantity must be a positive number greater than 0');
  }

  if (!destination || String(destination).trim() === '') {
    throw new Error('Destination name or APMC market is required for dispatch');
  }

  if (!inventoryId || !mongoose.Types.ObjectId.isValid(inventoryId)) {
    throw new Error('Valid inventoryId is required for dispatch');
  }

  const inventory = await StorageInventory.findOneAndUpdate(
    {
      _id: inventoryId,
      kisanId,
      availableQuantityQuintals: { $gte: qty },
    },
    {
      $inc: {
        availableQuantityQuintals: -qty,
        dispatchedQuantityQuintals: qty,
      },
    },
    { new: true }
  );

  if (!inventory) {
    const existingInv = await StorageInventory.findOne({ _id: inventoryId, kisanId }).lean();
    if (!existingInv) {
      throw new Error('Storage inventory lot not found or you are not authorized to dispatch from it');
    }
    throw new Error(
      `Insufficient available stock for dispatch (Requested: ${qty}q, Currently Available: ${existingInv.availableQuantityQuintals}q)`
    );
  }

  const newAvailable = Math.max(0, Math.round(inventory.availableQuantityQuintals * 100) / 100);
  const newDispatched = Math.round(inventory.dispatchedQuantityQuintals * 100) / 100;

  inventory.availableQuantityQuintals = newAvailable;
  inventory.dispatchedQuantityQuintals = newDispatched;
  inventory.status = newAvailable <= 0.001 ? 'COMPLETELY_DISPATCHED' : 'PARTIALLY_DISPATCHED';
  await inventory.save();

  if (inventory.harvestRecordId) {
    const updatedHarvest = await HarvestRecord.findOneAndUpdate(
      { _id: inventory.harvestRecordId, kisanId },
      {
        $inc: {
          storedQuantityQuintals: -qty,
          dispatchedQuantityQuintals: qty,
        },
      },
      { new: true }
    );
    if (updatedHarvest && updatedHarvest.storedQuantityQuintals < 0) {
      updatedHarvest.storedQuantityQuintals = 0;
      await updatedHarvest.save();
    }
  }

  const movement = new ProduceMovement({
    kisanId,
    inventoryId: inventory._id,
    harvestRecordId: inventory.harvestRecordId,
    cropId: inventory.cropId,
    cropName: inventory.cropName,
    movementType,
    quantityQuintals: qty,
    movementDate: new Date(),
    destination: String(destination).trim(),
    vehicleType,
    vehicleNumber,
    transportCost: Number(transportCost) || 0,
    invoiceOrBillNumber,
    receiverName,
    balanceAfterMovement: newAvailable,
    notes,
  });

  await movement.save();

  return {
    success: true,
    message: 'Produce dispatched successfully',
    inventory,
    movement,
    remainingAvailableQuintals: newAvailable,
  };
}

export async function getFarmerInventory(kisanId, filters = {}) {
  const query = { kisanId };
  if (filters.status && filters.status !== 'all') {
    query.status = filters.status;
  }
  if (filters.cropId && filters.cropId !== 'all') {
    query.cropId = String(filters.cropId).toLowerCase().trim();
  }

  return StorageInventory.find(query).sort({ createdAt: -1 }).lean();
}

export async function getFarmerMovementHistory(kisanId, filters = {}) {
  const query = { kisanId };
  if (filters.inventoryId) {
    if (!mongoose.Types.ObjectId.isValid(filters.inventoryId)) {
      return [];
    }
    query.inventoryId = filters.inventoryId;
  }
  if (filters.movementType && filters.movementType !== 'all') {
    query.movementType = filters.movementType;
  }

  return ProduceMovement.find(query).sort({ movementDate: -1 }).lean();
}

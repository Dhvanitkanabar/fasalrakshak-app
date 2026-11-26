import express from 'express';
import {
  createHarvestRecord,
  getHarvestRecords,
  getHarvestRecordById,
  updateHarvestRecord,
  deleteHarvestRecord,
  getStorageRecommendation,
  getCropStorageStandard,
  getFacilities,
  getFacility,
  estimateTransport,
  compareLogistics,
  getVehicles,
  intakeInventory,
  getInventory,
  getInventoryById,
  dispatchInventory,
  getMovements,
  getStorageDashboardSummary,
} from '../controllers/storageController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/dashboard-summary', protect, getStorageDashboardSummary);

router.post('/harvest', protect, createHarvestRecord);
router.get('/harvest', protect, getHarvestRecords);
router.get('/harvest/:id', protect, getHarvestRecordById);
router.put('/harvest/:id', protect, updateHarvestRecord);
router.delete('/harvest/:id', protect, deleteHarvestRecord);

router.post('/advisor/recommend', getStorageRecommendation);
router.get('/advisor/standards/:cropId', getCropStorageStandard);

router.get('/facilities', getFacilities);
router.get('/facilities/:id', getFacility);

router.get('/logistics/vehicles', getVehicles);
router.post('/logistics/estimate', estimateTransport);
router.post('/logistics/compare', compareLogistics);

router.post('/inventory/intake', protect, intakeInventory);
router.post('/inventory/dispatch', protect, dispatchInventory);
router.get('/inventory/movements', protect, getMovements);
router.get('/inventory', protect, getInventory);
router.get('/inventory/:id', protect, getInventoryById);

export default router;

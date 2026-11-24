import express from 'express';
import {
  getCropIntelligence,
  updateCropStage,
  getAdvisories,
  getCropRegistry,
} from '../controllers/cropIntelligenceController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/registry', getCropRegistry);
router.get('/advisories', getAdvisories);

router.get('/intelligence', protect, getCropIntelligence);
router.put('/:cropId/stage', protect, updateCropStage);

export default router;

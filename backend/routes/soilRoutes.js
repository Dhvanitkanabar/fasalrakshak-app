import express from 'express';
import {
  analyzeSoil,
  saveSoilReport,
  getSoilHistory,
  ocrExtract,
} from '../controllers/soilController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/analyze', analyzeSoil);

router.post('/ocr', ocrExtract);

router.post('/save', protect, saveSoilReport);

router.get('/history', protect, getSoilHistory);

export default router;

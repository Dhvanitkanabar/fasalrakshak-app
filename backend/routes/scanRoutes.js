import express from 'express';
import { saveScan, getUserScans } from '../controllers/scanController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protect);

router.post('/', saveScan);
router.get('/', getUserScans);

export default router;

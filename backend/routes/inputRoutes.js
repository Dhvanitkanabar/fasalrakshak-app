import express from 'express';
import {
  verifyInput,
  getVerificationById,
  getVerifications,
  getInputSources,
  recordComplaint,
  getComplaints,
} from '../controllers/inputController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/sources', getInputSources);

router.post('/verify', protect, verifyInput);
router.get('/verification/:id', protect, getVerificationById);
router.get('/verifications', protect, getVerifications);
router.post('/complaints', protect, recordComplaint);
router.get('/complaints', protect, getComplaints);

export default router;

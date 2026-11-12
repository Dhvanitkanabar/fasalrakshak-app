import express from 'express';
import {
  signup,
  login,
  getMe,
  logout,
  updateProfile,
  updateCommunicationPreferences,
  addActiveCrop,
  updateActiveCrop,
  deleteActiveCrop,
} from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { createRateLimiter } from '../middleware/rateLimitMiddleware.js';

const router = express.Router();

const authAttemptLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  max: 40,
  message: 'Too many authentication attempts. Please wait a minute and try again.',
});

router.post('/signup', authAttemptLimiter, signup);
router.post('/login', authAttemptLimiter, login);
router.get('/me', getMe);
router.post('/logout', logout);

router.put('/profile', protect, updateProfile);
router.put('/communication', protect, updateCommunicationPreferences);
router.post('/crops', protect, addActiveCrop);
router.put('/crops/:cropId', protect, updateActiveCrop);
router.delete('/crops/:cropId', protect, deleteActiveCrop);

export default router;

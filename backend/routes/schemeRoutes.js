import express from 'express';
import {
  getSchemes,
  getSchemeDetails,
  checkEligibility,
  toggleSaveScheme,
  getSavedSchemes,
  updateApplicationNotes,
} from '../controllers/schemeController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/', getSchemes);
router.get('/saved', protect, getSavedSchemes);
router.post('/saved', protect, toggleSaveScheme);
router.post('/eligibility', protect, checkEligibility);
router.post('/application-notes', protect, updateApplicationNotes);

router.get('/:schemeId', getSchemeDetails);

export default router;

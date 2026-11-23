import express from 'express';
import {
  getCommodities,
  getMandis,
  getPrices,
  getNearbyMandis,
  getTrends,
  calculateNetReturnController,
  compareMandisController,
  getWatchlist,
  saveWatchlistItem,
  deleteWatchlistItem,
} from '../controllers/marketController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/commodities', getCommodities);
router.get('/mandis', getMandis);
router.get('/prices', getPrices);
router.get('/nearby', getNearbyMandis);
router.get('/trends', getTrends);

router.post('/net-return', calculateNetReturnController);
router.post('/compare', compareMandisController);

router.get('/watchlist', protect, getWatchlist);
router.post('/watchlist', protect, saveWatchlistItem);
router.delete('/watchlist/:id', protect, deleteWatchlistItem);

export default router;

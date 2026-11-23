import mongoose from 'mongoose';
import { COMMODITY_REGISTRY, findCommodity } from '../data/commodityRegistry.js';
import { GUJARAT_MANDIS, findMandi } from '../data/gujaratMandis.js';
import {
  getLatestMarketPrices,
  getHistoricalTrends,
  evaluateFreshness,
  seedBaselinePricesIfNeeded,
} from '../services/marketDataService.js';
import { calculateNetReturn } from '../services/netReturnCalculator.js';
import { compareMandiOptions, getNearbyMandisForCrop } from '../services/marketComparisonService.js';
import MarketWatchlist from '../models/MarketWatchlist.js';
import MandiPrice from '../models/MandiPrice.js';
import { evaluateMarketWatchlistEvents } from '../services/notificationEventService.js';

export async function getCommodities(req, res) {
  try {
    res.status(200).json({
      success: true,
      count: COMMODITY_REGISTRY.length,
      commodities: COMMODITY_REGISTRY,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve commodities directory',
      error: error.message,
    });
  }
}

export async function getMandis(req, res) {
  try {
    const { district, region, search } = req.query;
    let filtered = [...GUJARAT_MANDIS];

    if (district) {
      const cleanDist = String(district).toLowerCase().trim();
      filtered = filtered.filter((m) => m.district.toLowerCase() === cleanDist);
    }
    if (region) {
      const cleanRegion = String(region).toLowerCase().trim();
      filtered = filtered.filter((m) => m.region.toLowerCase() === cleanRegion);
    }
    if (search) {
      const term = String(search).toLowerCase().trim();
      filtered = filtered.filter(
        (m) =>
          m.name.toLowerCase().includes(term) ||
          m.nameGu.includes(term) ||
          m.nameHi.includes(term) ||
          m.district.toLowerCase().includes(term)
      );
    }

    res.status(200).json({
      success: true,
      count: filtered.length,
      mandis: filtered,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve mandis directory',
      error: error.message,
    });
  }
}

export async function getPrices(req, res) {
  try {
    const { commodity, district, mandiId, freshness, sortBy } = req.query;
    const result = await getLatestMarketPrices({ commodity, district, mandiId, freshness, sortBy });
    res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve market prices',
      error: error.message,
    });
  }
}

export async function getNearbyMandis(req, res) {
  try {
    const { commodity, district, lat, lon } = req.query;
    if (!commodity) {
      return res.status(400).json({
        success: false,
        message: 'Commodity parameter is required to find nearby mandis',
      });
    }

    const farmerDistrict = district || (req.user ? req.user.district : null);
    const farmerCoords = lat && lon ? { lat: Number(lat), lon: Number(lon) } : null;

    const result = await getNearbyMandisForCrop({
      commodity,
      farmerDistrict,
      farmerCoords,
    });

    res.status(200).json(result);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to find nearby mandis',
      error: error.message,
    });
  }
}

export async function getTrends(req, res) {
  try {
    const { commodity, mandiId, days } = req.query;
    if (!commodity || !mandiId) {
      return res.status(400).json({
        success: false,
        message: 'Both commodity and mandiId are required for price trend analysis',
      });
    }

    const result = await getHistoricalTrends(commodity, mandiId, days);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function calculateNetReturnController(req, res) {
  try {
    const result = calculateNetReturn(req.body);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function compareMandisController(req, res) {
  try {
    const result = compareMandiOptions(req.body);
    res.status(200).json(result);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function getWatchlist(req, res) {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const items = await MarketWatchlist.find({ kisanId: req.user._id }).sort({ createdAt: -1 });

    await seedBaselinePricesIfNeeded();

    const enriched = await Promise.all(
      items.map(async (item) => {
        const latestPriceDoc = await MandiPrice.findOne({
          commodity: item.commodity,
          mandiId: item.mandiId,
        }).sort({ marketDate: -1 });

        let currentPrice = null;
        let isTargetReached = false;
        let freshnessStatus = 'SOURCE_UNAVAILABLE';
        let marketDate = null;

        if (latestPriceDoc) {
          currentPrice = latestPriceDoc.modalPrice;
          marketDate = latestPriceDoc.marketDate;
          freshnessStatus = evaluateFreshness(marketDate);

          if (item.condition === 'BELOW') {
            isTargetReached = currentPrice <= item.targetPrice;
          } else {
            
            isTargetReached = currentPrice >= item.targetPrice;
          }
        }

        return {
          _id: item._id,
          commodity: item.commodity,
          commodityName: item.commodityName || item.commodity,
          mandiId: item.mandiId,
          mandiName: item.mandiName,
          targetPrice: item.targetPrice,
          condition: item.condition,
          notes: item.notes,
          active: item.active,
          currentPrice,
          isTargetReached,
          marketDate,
          freshnessStatus,
          createdAt: item.createdAt,
        };
      })
    );

    res.status(200).json({
      success: true,
      count: enriched.length,
      watchlist: enriched,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve watchlist',
      error: error.message,
    });
  }
}

export async function saveWatchlistItem(req, res) {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { commodity, mandiId, targetPrice, condition = 'EQUAL_OR_ABOVE', notes = '' } = req.body;

    if (!commodity) {
      return res.status(400).json({ success: false, message: 'Commodity is required' });
    }
    if (!mandiId) {
      return res.status(400).json({ success: false, message: 'Mandi ID is required' });
    }
    const parsedTarget = Number(targetPrice);
    if (isNaN(parsedTarget) || parsedTarget <= 0) {
      return res.status(400).json({ success: false, message: 'Target price must be a valid number greater than 0' });
    }

    const commMeta = findCommodity(commodity);
    const mandiMeta = findMandi(mandiId);

    const cleanCommodity = String(commodity).toLowerCase().trim();
    const cleanMandiId = String(mandiId).toLowerCase().trim();

    const watchlistItem = await MarketWatchlist.findOneAndUpdate(
      {
        kisanId: req.user._id,
        commodity: cleanCommodity,
        mandiId: cleanMandiId,
      },
      {
        commodity: cleanCommodity,
        commodityName: commMeta ? commMeta.name : cleanCommodity,
        mandiId: cleanMandiId,
        mandiName: mandiMeta ? mandiMeta.name : cleanMandiId,
        targetPrice: parsedTarget,
        condition,
        notes: String(notes).trim().slice(0, 200),
        active: true,
      },
      { upsert: true, new: true, runValidators: true }
    );

    res.status(201).json({
      success: true,
      message: 'Watchlist alert saved successfully',
      item: watchlistItem,
    });

    evaluateMarketWatchlistEvents(req.user._id).catch(() => {});
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
}

export async function deleteWatchlistItem(req, res) {
  try {
    if (!req.user || !req.user._id) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }

    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid watchlist ID format' });
    }

    const deleted = await MarketWatchlist.findOneAndDelete({
      _id: id,
      kisanId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Watchlist item not found or you are not authorized to delete it',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Watchlist item removed',
      deletedId: id,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete watchlist item',
    });
  }
}

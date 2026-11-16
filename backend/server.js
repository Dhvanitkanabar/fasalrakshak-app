import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import multer from 'multer';
import connectDB from './config/db.js';
import { protect } from './middleware/authMiddleware.js';
import authRoutes from './routes/authRoutes.js';
import scanRoutes from './routes/scanRoutes.js';
import soilRoutes from './routes/soilRoutes.js';
import cropRoutes from './routes/cropRoutes.js';
import schemeRoutes from './routes/schemeRoutes.js';
import inputRoutes from './routes/inputRoutes.js';
import marketRoutes from './routes/marketRoutes.js';
import storageRoutes from './routes/storageRoutes.js';
import communicationRoutes from './routes/communicationRoutes.js';

dotenv.config();

connectDB();

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

const leafUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype && /^image\/(jpeg|jpg|png|webp)$/i.test(file.mimetype)) {
      cb(null, true);
    } else {
      const err = new Error('Unsupported image format. Only JPG, PNG, or WEBP allowed.');
      err.status = 400;
      cb(err, false);
    }
  },
});

app.use(express.json({
  limit: '10mb',
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  },
}));
app.use(express.urlencoded({
  extended: true,
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  },
}));
app.use(cookieParser());

const configuredOrigins = (process.env.CORS_ORIGINS || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    if (!origin || configuredOrigins.length === 0 || configuredOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('CORS origin not allowed'));
  },
  credentials: true,
}));

app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'KisanDost backend is running ✅',
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/scans', scanRoutes);
app.use('/api/soil', soilRoutes);
app.use('/api/crops', cropRoutes);
app.use('/api/schemes', schemeRoutes);
app.use('/api/inputs', inputRoutes);
app.use('/api/market', marketRoutes);
app.use('/api/storage', storageRoutes);
app.use('/api/communication', communicationRoutes);

app.get('/api/agri/market-rates', async (req, res) => {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const response = await fetch('https://agmarknet.gov.in/SearchCommoditywise.aspx', {
      signal: controller.signal,
    });
    clearTimeout(timeout);
    const html = await response.text();
    
    res.json({ success: true, html, rates: [], source: 'Agmarknet' });
  } catch (error) {
    res.status(200).json({ success: false, html: '', rates: [], fallback: true, message: 'Market rates server unavailable' });
  }
});

app.get('/api/agri/fertilizer-data', async (req, res) => {
  try {
    const apiKey = process.env.DATA_GOV_API_KEY || '';
    const url = apiKey
      ? `https://api.data.gov.in/resource/35be999b-0208-4354-b557-f6c3bebea060?api-key=${apiKey}&format=json&limit=8`
      : 'https://api.data.gov.in/resource/35be999b-0208-4354-b557-f6c3bebea060?format=json&limit=8';
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) {
      return res.status(200).json({ records: [], fallback: true, message: `Data service returned ${response.status}` });
    }
    const data = await response.json();
    res.json({ success: true, records: data.records || [], fallback: false });
  } catch (error) {
    res.status(200).json({ success: false, records: [], fallback: true, message: 'Fertilizer data service temporarily unavailable' });
  }
});

app.get('/api/weather', async (req, res) => {
  try {
    const rawLat = req.query.lat !== undefined ? Number(req.query.lat) : 21.1702;
    const rawLon = req.query.lon !== undefined ? Number(req.query.lon) : 72.8311;
    if (!Number.isFinite(rawLat) || rawLat < -90 || rawLat > 90 || !Number.isFinite(rawLon) || rawLon < -180 || rawLon > 180) {
      return res.status(400).json({ success: false, message: 'Valid numeric latitude (-90..90) and longitude (-180..180) are required' });
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${rawLat}&longitude=${rawLon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,precipitation_probability_max,sunrise,sunset,precipitation_sum&forecast_hours=24&timezone=auto`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) {
      throw new Error(`Open-Meteo returned status ${response.status}`);
    }
    const data = await response.json();
    res.json({ success: true, weather: data });
  } catch (error) {
    res.status(200).json({ success: false, weather: null, message: 'Weather service temporarily unavailable' });
  }
});

app.get('/api/weather/search', async (req, res) => {
  try {
    const query = req.query.q || '';
    if (!query || query.trim().length < 2) {
      return res.json({ success: true, results: [] });
    }
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 4000);
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=8&language=en&format=json`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) {
      return res.json({ success: false, results: [] });
    }
    const data = await response.json();
    const results = (data.results || []).map((loc) => ({
      id: loc.id,
      name: loc.name,
      admin1: loc.admin1 || '',
      admin2: loc.admin2 || '',
      country: loc.country || '',
      latitude: loc.latitude,
      longitude: loc.longitude,
    }));
    res.json({ success: true, results });
  } catch (error) {
    res.status(200).json({ success: false, results: [], message: 'Location search unavailable' });
  }
});

app.post('/api/agent/tools/disease', protect, leafUpload.single('image'), async (req, res) => {
  const aiBaseUrl = (process.env.AI_INFERENCE_URL || '').trim().replace(/\/+$/, '');
  if (!aiBaseUrl) {
    return res.status(503).json({
      success: false,
      aiServiceConfigured: false,
      message: 'Leaf disease AI inference service is not configured on this server. Ensure FastAPI AI service (:8000) is running or set AI_INFERENCE_URL.',
    });
  }

  if (!req.file || !req.file.buffer) {
    return res.status(400).json({
      success: false,
      message: 'Leaf image file is required for disease inference.',
    });
  }

  try {
    const formData = new FormData();
    const blob = new Blob([req.file.buffer], { type: req.file.mimetype || 'image/jpeg' });
    formData.append('file', blob, req.file.originalname || 'leaf_scan.jpg');
    if (req.body?.crop) {
      formData.append('crop', String(req.body.crop).trim());
    }

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    const aiRes = await fetch(`${aiBaseUrl}/api/v1/predict/disease`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });
    clearTimeout(timeout);

    if (!aiRes.ok) {
      return res.status(502).json({
        success: false,
        aiServiceConfigured: true,
        message: `AI inference service returned status ${aiRes.status}`,
      });
    }

    const data = await aiRes.json();
    return res.status(200).json({ success: true, ...data });
  } catch (_err) {
    return res.status(503).json({
      success: false,
      aiServiceConfigured: true,
      message: 'AI inference microservice is temporarily unreachable.',
    });
  }
});

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use((err, req, res, next) => {
  const status = err.status || (err.name === 'MulterError' ? 400 : 500);
  if (status >= 500) {
    console.error('Unhandled server error:', err.message);
  }
  const safeMessage =
    status >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error'
      : err.message || 'Internal server error';
  res.status(status).json({
    success: false,
    message: safeMessage,
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
  console.log(`✅ KisanDost Backend running on http://0.0.0.0:${PORT}`);
  console.log(`📡 Local check: http://localhost:${PORT}/api/health`);
});

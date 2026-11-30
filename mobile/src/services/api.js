import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { API_CONFIG, getCandidateUrls, LIVE_TUNNEL_URL, LOCAL_WIFI_URL } from '../constants/config';

export const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT_MS,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const setApiBaseUrl = (newUrl) => {
  if (newUrl && typeof newUrl === 'string') {
    let clean = newUrl.trim().replace(/\/+$/, '');
    if (clean.includes('mean-sensitivity') || clean.includes('hundred-russia')) {
      clean = API_CONFIG.BASE_URL;
    }
    apiClient.defaults.baseURL = clean;
    API_CONFIG.BASE_URL = clean;
    return clean;
  }
  return apiClient.defaults.baseURL;
};

export const findWorkingServer = async () => {
  const candidates = getCandidateUrls();
  for (const candidate of candidates) {
    try {
      const startTime = Date.now();
      const res = await axios.get(`${candidate}/api/health`, { timeout: 3000 });
      if (res.status === 200 && res.data?.success) {
        const latency = Date.now() - startTime;
        setApiBaseUrl(candidate);
        await saveCustomApiUrl(candidate);
        return { ok: true, url: candidate, latency, data: res.data };
      }
    } catch (e) {
      // try next candidate
    }
  }
  return { ok: false, url: apiClient.defaults.baseURL || API_CONFIG.BASE_URL };
};

export const loadStoredApiUrl = async () => {
  try {
    const stored = await SecureStore.getItemAsync('fasal_custom_api_url');
    if (stored) {
      if (stored.includes('mean-sensitivity') || stored.includes('hundred-russia')) {
        await SecureStore.deleteItemAsync('fasal_custom_api_url');
        return setApiBaseUrl(API_CONFIG.BASE_URL);
      }
      return setApiBaseUrl(stored);
    }
  } catch (e) {
    
  }
  return setApiBaseUrl(API_CONFIG.BASE_URL);
};

export const saveCustomApiUrl = async (url) => {
  try {
    const clean = (url || '').trim().replace(/\/+$/, '');
    if (!clean) return;
    await SecureStore.setItemAsync('fasal_custom_api_url', clean);
    return setApiBaseUrl(clean);
  } catch (e) {
    console.warn('Failed to persist custom API URL:', e);
  }
};

export const resetApiUrlToDefault = async () => {
  try {
    await SecureStore.deleteItemAsync('fasal_custom_api_url');
    const defaultUrl = LIVE_TUNNEL_URL || LOCAL_WIFI_URL;
    return setApiBaseUrl(defaultUrl);
  } catch (e) {
    console.warn('Failed to reset API URL:', e);
  }
};

export const checkServerHealth = async (targetUrl) => {
  const url = (targetUrl || apiClient.defaults.baseURL || API_CONFIG.BASE_URL).trim().replace(/\/+$/, '');
  const startTime = Date.now();
  try {
    const res = await axios.get(`${url}/api/health`, { timeout: 4500 });
    const latency = Date.now() - startTime;
    return { ok: true, data: res.data, status: res.status, url, latency };
  } catch (err) {
    const latency = Date.now() - startTime;
    let message = err.message || 'Cannot reach server';
    if (err.code === 'ECONNABORTED') {
      message = 'Connection timed out (no response within 4.5s).';
    } else if (err.message && err.message.includes('Network Error')) {
      message = 'Network error. Device cannot reach host.';
    }
    return { ok: false, error: message, code: err.code, url, latency };
  }
};

apiClient.interceptors.request.use(
  async (config) => {
    try {
      const token = await SecureStore.getItemAsync(API_CONFIG.TOKEN_KEY);
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (err) {
      console.warn('SecureStore retrieval error in request interceptor:', err);
    }

    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    let errorMessage = 'Network error. Please check your internet or server connection.';
    let statusCode = null;

    const currentBaseUrl = apiClient.defaults.baseURL || API_CONFIG.BASE_URL;

    // Automatic failover: if connection dropped or network error, attempt candidate fallback
    if (!error.response && error.config && !error.config._fallbackRetried) {
      const isNetError = error.message && error.message.includes('Network Error');
      const isTimeout = error.code === 'ECONNABORTED' || (error.message && error.message.includes('timeout'));
      if (isNetError || isTimeout) {
        error.config._fallbackRetried = true;
        try {
          const fallback = await findWorkingServer();
          if (fallback.ok && fallback.url) {
            error.config.baseURL = fallback.url;
            return apiClient(error.config);
          }
        } catch (fbErr) {
          // Fallback discovery failed, continue standard error formatting
        }
      }
    }

    if (error.response) {
      statusCode = error.response.status;
      errorMessage = error.response.data?.message || `Server returned error (${statusCode})`;
    } else if (error.code === 'ECONNABORTED') {
      errorMessage = `Server timed out (${currentBaseUrl}). Please make sure your iPhone and PC are connected to the same Wi-Fi.`;
    } else if (error.message && error.message.includes('Network Error')) {
      errorMessage = `Cannot connect to server at ${currentBaseUrl}. Check Wi-Fi connection.`;
    }

    const customError = new Error(errorMessage);
    customError.status = statusCode;
    customError.originalError = error;

    return Promise.reject(customError);
  }
);

export const authService = {
  
  login: async (mobile, pin) => {
    const response = await apiClient.post('/api/auth/login', {
      mobile: mobile.trim(),
      pin: pin.trim(),
    });
    return response.data;
  },

  signup: async (farmerData) => {
    const response = await apiClient.post('/api/auth/signup', {
      name: farmerData.name.trim(),
      mobile: farmerData.mobile.trim(),
      pin: farmerData.pin.trim(),
      gender: farmerData.gender,
      village: farmerData.village.trim(),
      district: farmerData.district.trim(),
      taluka: farmerData.taluka ? farmerData.taluka.trim() : undefined,
      state: farmerData.state || 'Gujarat',
      pincode: farmerData.pincode ? farmerData.pincode.toString().trim() : undefined,
      cropTypes: farmerData.cropTypes || [],
      landSize: farmerData.landSize ? farmerData.landSize.toString().trim() : undefined,
      deviceType: farmerData.deviceType || 'smartphone',
      preferredLanguage: farmerData.preferredLanguage || 'gu',
    });
    return response.data;
  },

  getMe: async () => {
    const response = await apiClient.get('/api/auth/me');
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await apiClient.put('/api/auth/profile', profileData);
    return response.data;
  },

  updateCommunication: async (communicationData) => {
    const response = await apiClient.put('/api/auth/communication', communicationData);
    return response.data;
  },

  addCrop: async (cropData) => {
    const response = await apiClient.post('/api/auth/crops', cropData);
    return response.data;
  },

  updateCrop: async (cropId, cropData) => {
    const response = await apiClient.put(`/api/auth/crops/${cropId}`, cropData);
    return response.data;
  },

  deleteCrop: async (cropId) => {
    const response = await apiClient.delete(`/api/auth/crops/${cropId}`);
    return response.data;
  },

  logout: async () => {
    try {
      const response = await apiClient.post('/api/auth/logout');
      return response.data;
    } catch (e) {
      
      return { success: true };
    }
  },
};

export const agriService = {
  
  getMarketRates: async () => {
    const response = await apiClient.get('/api/agri/market-rates');
    return response.data;
  },

  getFertilizerData: async () => {
    const response = await apiClient.get('/api/agri/fertilizer-data');
    return response.data;
  },

  getWeather: async (lat, lon) => {
    const params = lat && lon ? { lat, lon } : {};
    const response = await apiClient.get('/api/weather', { params });
    return response.data;
  },

  searchLocations: async (query) => {
    if (!query || query.trim().length < 2) return [];
    try {
      const response = await apiClient.get('/api/weather/search', {
        params: { q: query.trim() },
        timeout: 5000,
      });
      if (response.data && response.data.results && response.data.results.length > 0) {
        return response.data.results;
      }
    } catch (e) {
      
    }

    try {
      const directUrl = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=8&language=en&format=json`;
      const directRes = await fetch(directUrl);
      const directData = await directRes.json();
      return (directData.results || []).map((loc) => ({
        id: loc.id,
        name: loc.name,
        admin1: loc.admin1 || '',
        admin2: loc.admin2 || '',
        country: loc.country || '',
        latitude: loc.latitude,
        longitude: loc.longitude,
      }));
    } catch {
      return [];
    }
  },
};

export const scanService = {
  
  getScans: async () => {
    const response = await apiClient.get('/api/scans');
    return response.data;
  },
};

export const cropIntelligenceService = {
  
  getIntelligence: async (lat, lon) => {
    const params = lat && lon ? { lat, lon } : {};
    const response = await apiClient.get('/api/crops/intelligence', { params });
    return response.data;
  },

  confirmStage: async (cropId, farmerConfirmedStage) => {
    const response = await apiClient.put(`/api/crops/${cropId}/stage`, { farmerConfirmedStage });
    return response.data;
  },

  getAdvisories: async (cropId, stageId, districtId) => {
    const params = {};
    if (cropId) params.cropId = cropId;
    if (stageId) params.stageId = stageId;
    if (districtId) params.districtId = districtId;
    const response = await apiClient.get('/api/crops/advisories', { params });
    return response.data;
  },

  getCropRegistry: async () => {
    const response = await apiClient.get('/api/crops/registry');
    return response.data;
  },
};

export const schemeService = {
  
  getSchemes: async (category, search, lang) => {
    const params = {};
    if (category) params.category = category;
    if (search) params.search = search;
    if (lang) params.lang = lang;
    const response = await apiClient.get('/api/schemes', { params });
    return response.data;
  },

  getSchemeDetails: async (schemeId) => {
    const response = await apiClient.get(`/api/schemes/${schemeId}`);
    return response.data;
  },

  checkEligibility: async (schemeId, additionalInputs = {}) => {
    const response = await apiClient.post('/api/schemes/eligibility', {
      schemeId,
      additionalInputs,
    });
    return response.data;
  },

  toggleSaveScheme: async (schemeId, isSaved = true) => {
    const response = await apiClient.post('/api/schemes/saved', {
      schemeId,
      isSaved,
    });
    return response.data;
  },

  getSavedSchemes: async () => {
    const response = await apiClient.get('/api/schemes/saved');
    return response.data;
  },

  updateApplicationNotes: async (data) => {
    const response = await apiClient.post('/api/schemes/application-notes', data);
    return response.data;
  },
};

export const inputService = {
  
  verifyInput: async (inputData) => {
    const response = await apiClient.post('/api/inputs/verify', inputData);
    return response.data;
  },

  getVerificationById: async (id) => {
    const response = await apiClient.get(`/api/inputs/verification/${id}`);
    return response.data;
  },

  getVerifications: async () => {
    const response = await apiClient.get('/api/inputs/verifications');
    return response.data;
  },

  getInputSources: async () => {
    const response = await apiClient.get('/api/inputs/sources');
    return response.data;
  },

  recordComplaint: async (complaintData) => {
    const response = await apiClient.post('/api/inputs/complaints', complaintData);
    return response.data;
  },

  getComplaints: async () => {
    const response = await apiClient.get('/api/inputs/complaints');
    return response.data;
  },
};

export const marketService = {
  
  getCommodities: async () => {
    const response = await apiClient.get('/api/market/commodities');
    return response.data;
  },

  getMandis: async (params = {}) => {
    const response = await apiClient.get('/api/market/mandis', { params });
    return response.data;
  },

  getPrices: async (params = {}) => {
    const response = await apiClient.get('/api/market/prices', { params });
    return response.data;
  },

  getNearbyMandis: async (params = {}) => {
    const response = await apiClient.get('/api/market/nearby', { params });
    return response.data;
  },

  getTrends: async (commodity, mandiId, days = 30) => {
    const response = await apiClient.get('/api/market/trends', {
      params: { commodity, mandiId, days },
    });
    return response.data;
  },

  calculateNetReturn: async (calculatorData) => {
    const response = await apiClient.post('/api/market/net-return', calculatorData);
    return response.data;
  },

  compareMandis: async (comparisonData) => {
    const response = await apiClient.post('/api/market/compare', comparisonData);
    return response.data;
  },

  getWatchlist: async () => {
    const response = await apiClient.get('/api/market/watchlist');
    return response.data;
  },

  saveWatchlistItem: async (itemData) => {
    const response = await apiClient.post('/api/market/watchlist', itemData);
    return response.data;
  },

  deleteWatchlistItem: async (id) => {
    const response = await apiClient.delete(`/api/market/watchlist/${id}`);
    return response.data;
  },
};

export const storageService = {
  
  getDashboardSummary: async () => {
    const response = await apiClient.get('/api/storage/dashboard-summary');
    return response.data;
  },

  createHarvest: async (harvestData) => {
    const response = await apiClient.post('/api/storage/harvest', harvestData);
    return response.data;
  },

  getHarvests: async (params = {}) => {
    const response = await apiClient.get('/api/storage/harvest', { params });
    return response.data;
  },

  getHarvestById: async (id) => {
    const response = await apiClient.get(`/api/storage/harvest/${id}`);
    return response.data;
  },

  updateHarvest: async (id, data) => {
    const response = await apiClient.put(`/api/storage/harvest/${id}`, data);
    return response.data;
  },

  deleteHarvest: async (id) => {
    const response = await apiClient.delete(`/api/storage/harvest/${id}`);
    return response.data;
  },

  getStorageRecommendation: async (advisorData) => {
    const response = await apiClient.post('/api/storage/advisor/recommend', advisorData);
    return response.data;
  },

  getCropStandard: async (cropId) => {
    const response = await apiClient.get(`/api/storage/advisor/standards/${cropId}`);
    return response.data;
  },

  getFacilities: async (params = {}) => {
    const response = await apiClient.get('/api/storage/facilities', { params });
    return response.data;
  },

  getFacility: async (id) => {
    const response = await apiClient.get(`/api/storage/facilities/${id}`);
    return response.data;
  },

  getVehicles: async () => {
    const response = await apiClient.get('/api/storage/logistics/vehicles');
    return response.data;
  },

  estimateTransport: async (transportData) => {
    const response = await apiClient.post('/api/storage/logistics/estimate', transportData);
    return response.data;
  },

  compareLogistics: async (comparisonData) => {
    const response = await apiClient.post('/api/storage/logistics/compare', comparisonData);
    return response.data;
  },

  intakeInventory: async (intakeData) => {
    const response = await apiClient.post('/api/storage/inventory/intake', intakeData);
    return response.data;
  },

  getInventory: async (params = {}) => {
    const response = await apiClient.get('/api/storage/inventory', { params });
    return response.data;
  },

  getInventoryById: async (id) => {
    const response = await apiClient.get(`/api/storage/inventory/${id}`);
    return response.data;
  },

  dispatchInventory: async (dispatchData) => {
    const response = await apiClient.post('/api/storage/inventory/dispatch', dispatchData);
    return response.data;
  },

  getMovements: async (params = {}) => {
    const response = await apiClient.get('/api/storage/inventory/movements', { params });
    return response.data;
  },
};

export const communicationService = {
  
  getPreferences: async () => {
    const response = await apiClient.get('/api/communication/preferences');
    return response.data;
  },

  updatePreferences: async (payload) => {
    const response = await apiClient.put('/api/communication/preferences', payload);
    return response.data;
  },

  verifyContactNumber: async (payload) => {
    const response = await apiClient.post('/api/communication/verify-number', payload);
    return response.data;
  },

  getConsents: async () => {
    const response = await apiClient.get('/api/communication/consent');
    return response.data;
  },

  grantConsent: async (payload) => {
    const response = await apiClient.post('/api/communication/consent', payload);
    return response.data;
  },

  revokeConsent: async (consentId, reason = 'farmer_revoked_in_app') => {
    const response = await apiClient.delete(`/api/communication/consent/${consentId}`, {
      data: { reason },
    });
    return response.data;
  },

  getNotifications: async (params = {}) => {
    const response = await apiClient.get('/api/communication/notifications', { params });
    return response.data;
  },

  getNotificationById: async (id) => {
    const response = await apiClient.get(`/api/communication/notifications/${id}`);
    return response.data;
  },

  markNotificationRead: async (id) => {
    const response = await apiClient.put(`/api/communication/notifications/${id}/read`);
    return response.data;
  },

  markAllRead: async () => {
    const response = await apiClient.put('/api/communication/notifications/read-all');
    return response.data;
  },

  evaluateNotifications: async () => {
    const response = await apiClient.post('/api/communication/notifications/evaluate');
    return response.data;
  },

  getHistory: async (params = {}) => {
    const response = await apiClient.get('/api/communication/history', { params });
    return response.data;
  },

  getTemplates: async (params = {}) => {
    const response = await apiClient.get('/api/communication/templates', { params });
    return response.data;
  },

  getProvidersStatus: async () => {
    const response = await apiClient.get('/api/communication/providers/status');
    return response.data;
  },

  startVoiceSession: async (payload = {}) => {
    const response = await apiClient.post('/api/communication/voice/session', payload);
    return response.data;
  },

  sendVoiceTurn: async (sessionId, payload) => {
    const response = await apiClient.post(`/api/communication/voice/session/${sessionId}/turn`, payload);
    return response.data;
  },

  endVoiceSession: async (sessionId) => {
    const response = await apiClient.post(`/api/communication/voice/session/${sessionId}/end`);
    return response.data;
  },
};

export default apiClient;

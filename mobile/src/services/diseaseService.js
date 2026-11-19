import axios from 'axios';
import { apiClient } from './api';
import { API_CONFIG } from '../constants/config';

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; 
const SUPPORTED_EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp'];

export const diseaseService = {
  
  validateImage: (imageAsset) => {
    if (!imageAsset || !imageAsset.uri) {
      return { valid: false, error: 'No image selected. Please capture or select a leaf photo.' };
    }

    if (imageAsset.fileSize && imageAsset.fileSize > MAX_IMAGE_SIZE_BYTES) {
      return {
        valid: false,
        error: `Photo is too large (${(imageAsset.fileSize / (1024 * 1024)).toFixed(1)}MB). Max size is 10MB.`,
      };
    }

    const uri = imageAsset.uri.toLowerCase();
    const mimeType = imageAsset.mimeType ? imageAsset.mimeType.toLowerCase() : '';

    const hasValidExt = SUPPORTED_EXTENSIONS.some((ext) => uri.endsWith(`.${ext}`));
    const hasValidMime =
      mimeType.includes('jpeg') ||
      mimeType.includes('jpg') ||
      mimeType.includes('png') ||
      mimeType.includes('webp');

    if (!hasValidExt && !hasValidMime && !uri.startsWith('file:') && !uri.startsWith('content:')) {
      return {
        valid: false,
        error: 'Unsupported image format. Please use JPG, PNG, or WEBP leaf photos.',
      };
    }

    return { valid: true };
  },

  predictDisease: async (imageAsset, selectedCrop = '') => {
    
    const validation = diseaseService.validateImage(imageAsset);
    if (!validation.valid) {
      throw new Error(validation.error);
    }

    const fileUri = imageAsset.uri;
    const filename = imageAsset.fileName || fileUri.split('/').pop() || 'leaf_scan.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const ext = match ? match[1].toLowerCase() : 'jpg';
    const mimeType = imageAsset.mimeType || (ext === 'png' ? 'image/png' : 'image/jpeg');

    const formData = new FormData();
    formData.append('image', {
      uri: fileUri,
      name: filename,
      type: mimeType,
    });

    if (selectedCrop) {
      formData.append('crop', selectedCrop);
    }

    try {
      const response = await apiClient.post('/api/agent/tools/disease', formData);
      const data = response.data;

      return diseaseService.normalizePredictionResponse(data, selectedCrop);
    } catch (nodeError) {
      console.warn('Node backend /api/agent/tools/disease error:', nodeError.message);

      if (nodeError.status === 401 || nodeError.status === 403) {
        throw new Error(nodeError.message || 'Authentication required to analyze crop disease. Please log in.');
      }

      try {
        const aiBaseUrl = process.env.EXPO_PUBLIC_AI_API_URL || API_CONFIG.BASE_URL.replace(':5000', ':8000');
        const fastApiFormData = new FormData();
        fastApiFormData.append('file', {
          uri: fileUri,
          name: filename,
          type: mimeType,
        });

        const fastApiResponse = await axios.post(`${aiBaseUrl}/api/v1/predict/disease`, fastApiFormData, {
          timeout: 20000,
        });

        return diseaseService.normalizePredictionResponse(fastApiResponse.data, selectedCrop);
      } catch (fastApiError) {
        
        const errorMsg =
          nodeError.message && !nodeError.message.includes('status code')
            ? nodeError.message
            : 'AI Inference service unreachable. Please ensure the KisanDost backend is running on your network.';
        throw new Error(errorMsg);
      }
    }
  },

  normalizePredictionResponse: (raw, selectedCrop) => {
    
    const crop = raw.crop || selectedCrop || 'Crop';

    const rawDisease = raw.disease || raw.diseaseName || 'Healthy';
    const isHealthy = rawDisease.toLowerCase().includes('healthy');
    const disease = isHealthy
      ? 'Healthy Plant (No Disease)'
      : rawDisease.replace(/___/g, ' - ').replace(/_/g, ' ').trim();

    let confidence = 95.0;
    if (typeof raw.confidence === 'number') {
      confidence = raw.confidence > 1 ? raw.confidence : raw.confidence * 100;
    }

    const rawSev = raw.severity ? String(raw.severity).trim().toLowerCase() : '';
    let severity = 'Medium';
    if (isHealthy) {
      severity = 'Low';
    } else if (rawSev === 'critical') {
      severity = 'Critical';
    } else if (rawSev === 'high') {
      severity = 'High';
    } else if (rawSev === 'medium') {
      severity = 'Medium';
    } else if (rawSev === 'low') {
      severity = 'Low';
    } else {
      severity = confidence > 90 ? 'High' : confidence > 70 ? 'Medium' : 'Low';
    }

    const treatment =
      raw.treatment ||
      raw.remedy ||
      (isHealthy
        ? 'No chemical treatment needed. Maintain optimal irrigation and organic compost balance.'
        : 'Apply recommended broad-spectrum fungicide or copper spray at 2g/liter water.');

    const prevention =
      raw.prevention ||
      'Prune lower diseased foliage, sanitize farm tools after use, and avoid overhead sprinkler watering.';

    const topPredictions = Array.isArray(raw.top_predictions)
      ? raw.top_predictions.map((p) => ({
          disease: p.disease ? p.disease.replace(/___/g, ' - ').replace(/_/g, ' ').trim() : 'Alternative',
          confidence: p.confidence > 1 ? Number(p.confidence.toFixed(1)) : Number((p.confidence * 100).toFixed(1)),
        }))
      : [];

    let heatmap = raw.heatmap || null;
    if (heatmap && typeof heatmap === 'string') {
      if (!heatmap.startsWith('http') && !heatmap.startsWith('data:')) {
        heatmap = `data:image/png;base64,${heatmap}`;
      }
    }

    const modelVersion =
      raw.model_version ||
      raw.modelVersion ||
      (raw.architecture ? `PyTorch ${raw.architecture}` : 'PyTorch EfficientNet-B0 (v2)');

    return {
      success: true,
      crop,
      disease,
      confidence: Number(confidence.toFixed(1)),
      severity,
      healthStatus: isHealthy ? 'Healthy' : 'Diseased',
      treatment,
      prevention,
      symptoms: raw.symptoms || [
        isHealthy
          ? 'Vibrant green foliage with no visible chlorosis'
          : 'Discolored lesions or blight patches on leaf lamina',
      ],
      topPredictions,
      heatmap,
      inferenceMs: raw.inference_ms || 120,
      modelVersion,
    };
  },

  saveScanHistory: async (diagnosisResult, imageUri = '') => {
    
    const healthStatusLower = (diagnosisResult.healthStatus || '').toLowerCase();
    const validHealthStatus =
      healthStatusLower === 'healthy' ? 'healthy' : healthStatusLower === 'diseased' ? 'diseased' : 'uncertain';

    let persistentImageUrl = imageUri;
    if (
      !persistentImageUrl ||
      persistentImageUrl.startsWith('file:') ||
      persistentImageUrl.startsWith('data:') ||
      persistentImageUrl.startsWith('content:')
    ) {
      persistentImageUrl = '';
    }

    const payload = {
      imageUrl: persistentImageUrl,
      cropName: diagnosisResult.crop,
      diseaseName: diagnosisResult.disease,
      healthStatus: validHealthStatus,
      severity: diagnosisResult.severity.toLowerCase(),
      confidencePercent: Math.round(diagnosisResult.confidence),
      symptoms: diagnosisResult.symptoms || [],
      preventionTips: diagnosisResult.prevention ? [diagnosisResult.prevention] : [],
      treatments: [
        {
          step: 1,
          action: 'Recommended Remedy',
          detail: diagnosisResult.treatment,
          timing: 'Immediate',
          type: validHealthStatus === 'healthy' ? 'cultural' : 'chemical',
        },
        {
          step: 2,
          action: 'Preventive Measures',
          detail: diagnosisResult.prevention,
          timing: 'Ongoing',
          type: 'cultural',
        },
      ],
    };

    const response = await apiClient.post('/api/scans', payload);
    return response.data;
  },

  getScanHistory: async () => {
    const response = await apiClient.get('/api/scans');
    return response.data;
  },
};

export default diseaseService;

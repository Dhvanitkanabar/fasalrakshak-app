import { Platform, NativeModules } from 'react-native';

const LIVE_TUNNEL_URL = 'https://rug-electronics-civilization-verbal.trycloudflare.com';

const getDevApiUrl = () => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (envUrl && typeof envUrl === 'string' && !envUrl.includes('mean-sensitivity')) {
    return envUrl.trim().replace(/\/+$/, '');
  }

  try {
    const scriptURL = NativeModules?.SourceCode?.scriptURL;
    if (scriptURL) {
      const match = scriptURL.match(/^https?:\/\/([^/:]+)/);
      if (match && match[1] && match[1] !== 'localhost' && match[1] !== '127.0.0.1') {
        return `http://${match[1]}:5000`;
      }
    }
  } catch (e) {
    
  }

  if (Platform.OS === 'android') {
    return 'http://10.0.2.2:5000';
  }

  return LIVE_TUNNEL_URL;
};

export const API_CONFIG = {
  BASE_URL: getDevApiUrl(),
  TIMEOUT_MS: 15000,
  TOKEN_KEY: 'fasal_token',
};

export default API_CONFIG;

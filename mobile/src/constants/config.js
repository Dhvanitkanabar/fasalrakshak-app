import { Platform, NativeModules } from 'react-native';

export const LIVE_TUNNEL_URL = 'https://rug-electronics-civilization-verbal.trycloudflare.com';
export const LOCAL_WIFI_URL = 'http://192.168.1.88:5000';

export const getCandidateUrls = () => {
  const list = [];

  // 1. Live Tunnel URL
  if (LIVE_TUNNEL_URL) list.push(LIVE_TUNNEL_URL);

  // 2. Local Wi-Fi PC IP
  if (LOCAL_WIFI_URL) list.push(LOCAL_WIFI_URL);

  // 3. Environment Variable (if not stale)
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (
    envUrl &&
    typeof envUrl === 'string' &&
    !envUrl.includes('hundred-russia') &&
    !envUrl.includes('mean-sensitivity')
  ) {
    list.unshift(envUrl.trim().replace(/\/+$/, ''));
  }

  // 4. Metro Dev Host (scriptURL)
  try {
    const scriptURL = NativeModules?.SourceCode?.scriptURL;
    if (scriptURL) {
      const match = scriptURL.match(/^https?:\/\/([^/:]+)/);
      if (match && match[1] && match[1] !== 'localhost' && match[1] !== '127.0.0.1') {
        list.push(`http://${match[1]}:5000`);
      }
    }
  } catch (e) {}

  // 5. Android Emulator host / localhost fallback
  if (Platform.OS === 'android') {
    list.push('http://10.0.2.2:5000');
  }
  list.push('http://127.0.0.1:5000');

  // Return deduplicated array
  return [...new Set(list.filter(Boolean))];
};

const getDevApiUrl = () => {
  const envUrl = process.env.EXPO_PUBLIC_API_URL;
  if (
    envUrl &&
    typeof envUrl === 'string' &&
    !envUrl.includes('hundred-russia') &&
    !envUrl.includes('mean-sensitivity')
  ) {
    return envUrl.trim().replace(/\/+$/, '');
  }

  // If on local Wi-Fi / dev machine, prefer scriptURL or local Wi-Fi if available
  try {
    const scriptURL = NativeModules?.SourceCode?.scriptURL;
    if (scriptURL) {
      const match = scriptURL.match(/^https?:\/\/([^/:]+)/);
      if (match && match[1] && match[1] !== 'localhost' && match[1] !== '127.0.0.1') {
        return `http://${match[1]}:5000`;
      }
    }
  } catch (e) {}

  // Default to live verified tunnel URL
  return LIVE_TUNNEL_URL;
};

export const API_CONFIG = {
  BASE_URL: getDevApiUrl(),
  TIMEOUT_MS: 15000,
  TOKEN_KEY: 'fasal_token',
};

export default API_CONFIG;

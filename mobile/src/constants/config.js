import { Platform, NativeModules } from 'react-native';

const getDevApiUrl = () => {
  
  if (process.env.EXPO_PUBLIC_API_URL) {
    return process.env.EXPO_PUBLIC_API_URL;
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

  return 'https://hundred-russia-delayed-affiliated.trycloudflare.com';
};

export const API_CONFIG = {
  BASE_URL: getDevApiUrl(),
  TIMEOUT_MS: 15000,
  TOKEN_KEY: 'fasal_token',
};

export default API_CONFIG;

import React, { createContext, useState, useEffect, useContext } from 'react';
import * as SecureStore from 'expo-secure-store';
import { API_CONFIG } from '../constants/config';
import { authService, loadStoredApiUrl } from '../services/api';

export const AuthContext = createContext({
  user: null,
  token: null,
  isLoading: true,
  isAuthenticated: false,
  login: async () => {},
  signup: async () => {},
  logout: async () => {},
  refreshProfile: async () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    restoreSession();
  }, []);

  const restoreSession = async () => {
    try {
      setIsLoading(true);
      try {
        const stored = await SecureStore.getItemAsync('fasal_custom_api_url');
        if (stored && (stored.includes('mean-sensitivity') || (stored.includes('trycloudflare.com') && stored !== API_CONFIG.BASE_URL))) {
          await SecureStore.deleteItemAsync('fasal_custom_api_url');
        }
      } catch (e) {}
      await loadStoredApiUrl();
      const savedToken = await SecureStore.getItemAsync(API_CONFIG.TOKEN_KEY);

      if (!savedToken) {
        setToken(null);
        setUser(null);
        setIsLoading(false);
        return;
      }

      setToken(savedToken);
      const res = await authService.getMe();

      if (res && res.success && res.user) {
        setUser(res.user);
      } else {
        
        await SecureStore.deleteItemAsync(API_CONFIG.TOKEN_KEY);
        setToken(null);
        setUser(null);
      }
    } catch (error) {
      console.warn('Session restoration failed or token expired:', error.message);
      
      if (error.status === 401) {
        try {
          await SecureStore.deleteItemAsync(API_CONFIG.TOKEN_KEY);
        } catch (delErr) {
          console.warn('Failed to delete invalid token from SecureStore:', delErr);
        }
        setToken(null);
        setUser(null);
      } else {
        
        setToken(null);
        setUser(null);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (mobile, pin) => {
    try {
      const data = await authService.login(mobile, pin);

      if (data && data.success && data.token) {
        
        await SecureStore.setItemAsync(API_CONFIG.TOKEN_KEY, data.token);
        setToken(data.token);
        setUser(data.user);
        return { success: true, user: data.user };
      } else {
        throw new Error(data?.message || 'Login failed. Please check credentials.');
      }
    } catch (error) {
      throw error;
    }
  };

  const signup = async (farmerData) => {
    try {
      const data = await authService.signup(farmerData);

      if (data && data.success && data.token) {
        
        await SecureStore.setItemAsync(API_CONFIG.TOKEN_KEY, data.token);
        setToken(data.token);
        setUser(data.user);
        return { success: true, user: data.user };
      } else {
        throw new Error(data?.message || 'Registration failed.');
      }
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await authService.logout();
    } catch (e) {
      console.warn('Backend logout notification skipped:', e.message);
    } finally {
      
      try {
        await SecureStore.deleteItemAsync(API_CONFIG.TOKEN_KEY);
      } catch (err) {
        console.warn('Error purging SecureStore token:', err);
      }
      setToken(null);
      setUser(null);
    }
  };

  const refreshProfile = async () => {
    try {
      const res = await authService.getMe();
      if (res && res.success && res.user) {
        setUser(res.user);
        return res.user;
      }
    } catch (err) {
      console.warn('Failed to refresh profile:', err.message);
    }
    return null;
  };

  const updateUserProfile = async (profileData) => {
    try {
      const res = await authService.updateProfile(profileData);
      if (res && res.success && res.user) {
        setUser(res.user);
        return res;
      }
      throw new Error(res?.message || 'Failed to update profile');
    } catch (err) {
      throw err;
    }
  };

  const updateCommunication = async (commData) => {
    try {
      const res = await authService.updateCommunication(commData);
      if (res && res.success) {
        setUser((prev) => ({
          ...prev,
          communication: res.communication,
          preferredLanguage: res.communication?.preferredLanguage || prev?.preferredLanguage,
          deviceType: res.communication?.deviceType || prev?.deviceType,
        }));
        return res;
      }
      throw new Error(res?.message || 'Failed to update communication preferences');
    } catch (err) {
      throw err;
    }
  };

  const addActiveCrop = async (cropData) => {
    try {
      const res = await authService.addCrop(cropData);
      if (res && res.success) {
        setUser((prev) => ({
          ...prev,
          activeCrops: res.activeCrops || [...(prev?.activeCrops || []), res.crop],
        }));
        return res;
      }
      throw new Error(res?.message || 'Failed to add crop');
    } catch (err) {
      throw err;
    }
  };

  const updateActiveCrop = async (cropId, cropData) => {
    try {
      const res = await authService.updateCrop(cropId, cropData);
      if (res && res.success) {
        setUser((prev) => ({
          ...prev,
          activeCrops: res.activeCrops,
        }));
        return res;
      }
      throw new Error(res?.message || 'Failed to update crop');
    } catch (err) {
      throw err;
    }
  };

  const deleteActiveCrop = async (cropId) => {
    try {
      const res = await authService.deleteCrop(cropId);
      if (res && res.success) {
        setUser((prev) => ({
          ...prev,
          activeCrops: res.activeCrops,
        }));
        return res;
      }
      throw new Error(res?.message || 'Failed to delete crop');
    } catch (err) {
      throw err;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        isAuthenticated: !!token && !!user,
        login,
        signup,
        logout,
        refreshProfile,
        restoreSession,
        updateUserProfile,
        updateCommunication,
        addActiveCrop,
        updateActiveCrop,
        deleteActiveCrop,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;

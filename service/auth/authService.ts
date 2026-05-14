import axios from 'axios';
import apiClient from '../api/apiClient';
import { tokenService } from './tokenService';
import { Platform } from 'react-native';
import { useAuthStore } from '@/store/useAuthStore';
import { extractPayload } from '../api/apiClient';

// Helper to get GoogleSignin safely
const getGoogleSignin = () => {
  try {
    const { GoogleSignin } = require('@react-native-google-signin/google-signin');
    return GoogleSignin;
  } catch (error) {
    console.warn('GoogleSignin native module not found');
    return null;
  }
};

// Initial configuration
const GoogleSignin = getGoogleSignin();
if (GoogleSignin) {
  try {
    GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID,
      offlineAccess: true,
    });
  } catch (error) {
    console.warn('GoogleSignin.configure failed:', error);
  }
}

export const authService = {
  async loginWithGoogle() {
    const GoogleSignin = getGoogleSignin();
    if (!GoogleSignin) {
      return {
        success: false,
        message: 'Google Sign-In is not supported on this device or environment (e.g. Expo Go). Please use a development build.'
      };
    }

    try {
      console.log("startingb ...: ");
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.data?.idToken;
      console.log("idtoken: ", idToken);
      if (!idToken) {
        throw new Error('No ID token received from Google');
      }
      const response = await apiClient.post('/auth/google', {
        idToken,
        deviceName: `${Platform.OS} ${Platform.Version}`,
      });

      if (response.data.success) {
        // Use extractPayload for consistent response handling
        const data = extractPayload(response);
        const tokens = data?.tokens || (data?.accessToken ? data : null);
        const userData = data?.user || (data?.id ? data : null);

        if (tokens && tokens.accessToken) {
          await tokenService.saveTokens(tokens.accessToken, tokens.refreshToken);
        }

        if (userData) {
          useAuthStore.getState().setUser(userData);
        }

        return { user: userData, success: true };
      }

      return { success: false, message: response.data.message };
    } catch (error: any) {
      console.error('Google Sign-In Error:', error);
      return { success: false, error };
    }
  },

  async logout() {
    const GoogleSignin = getGoogleSignin();
    try {
      if (GoogleSignin) {
        await GoogleSignin.signOut();
      }
      await useAuthStore.getState().logout();
      return { success: true };
    } catch (error) {
      console.error('Logout Error:', error);
      return { success: false, error };
    }
  },

  async refreshToken(): Promise<boolean> {
    try {
      const refreshToken = await tokenService.getRefreshToken();
      if (!refreshToken) {
        return false;
      }

      // Optional: skip refresh if refresh token itself is expired
      if (tokenService.isTokenExpired(refreshToken)) {
        return false;
      }

      const DEFAULT_BASE_URL = Platform.select({
        ios: 'http://localhost:3000/api/v1',
        android: 'http://10.0.2.2:3000/api/v1',
        default: 'http://172.18.78.246:3000/api/v1',
      });
      const BASE_URL = process.env.EXPO_PUBLIC_API_URL || DEFAULT_BASE_URL;

      const response = await axios.post(`${BASE_URL}/auth/refresh`, {
        refreshToken,
      }, { timeout: 10000 });

      if (response.data.success) {
        const payload = extractPayload(response);
        const tokens = payload?.tokens || payload;
        const accessToken = tokens?.accessToken || tokens?.access_token;
        const newRefreshToken = tokens?.refreshToken || tokens?.refresh_token;

        if (accessToken) {
          const oldRefreshToken = await tokenService.getRefreshToken();
          const refreshTokenToSave = newRefreshToken || oldRefreshToken;
          if (refreshTokenToSave) {
            await tokenService.saveTokens(accessToken, refreshTokenToSave);
          }
          return true;
        }
      }
      return false;
    } catch (error) {
      console.error('Token refresh failed:', error);
      await tokenService.removeTokens();
      return false;
    }
  },

  async getProfile() {
    try {
      const response = await apiClient.get('/user/me');
      if (response.data.success) {
        const data = extractPayload(response);
        const userData = data?.user ? data.user : data;
        useAuthStore.getState().setUser(userData);
        return userData;
      }
      return null;
    } catch (error) {
      console.error('Get Profile Error:', error);
      throw error;
    }
  },

  async getSubscription() {
    try {
      const response = await apiClient.get('/user/sub');
      if (response.data.success) {
        const data = extractPayload(response);
        return data?.isPro || false;
      }
      return false;
    } catch (error) {
      console.error('Get Subscription Error:', error);
      throw error;
    }
  },

  async getUsage() {
    try {
      const response = await apiClient.get('/user/usage');
      if (response.data.success) {
        const data = extractPayload(response);
        return {
          recordingMinutesUsed: data?.recordingMinutesUsed || 0,
          recordingCount: data?.recordingCount || 0,
          aiSearchCount: data?.aiSearchCount || 0,
          aiAskCount: data?.aiAskCount || 0,
        };
      }
      return null;
    } catch (error) {
      console.error('Get Usage Error:', error);
      throw error;
    }
  },

  async updateProfile(data: { name?: string; language?: string }) {
    try {
      const response = await apiClient.post('/user/', data);
      return response.data;
    } catch (error) {
      console.error('Update Profile Error:', error);
      throw error;
    }
  }
};

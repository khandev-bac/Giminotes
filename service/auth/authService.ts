import apiClient from '../api/apiClient';
import { tokenService } from './tokenService';
import { Platform } from 'react-native';
import { useAuthStore } from '@/store/useAuthStore';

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
      console.log("startingb ...: ")
      await GoogleSignin.hasPlayServices();
      const userInfo = await GoogleSignin.signIn();
      const idToken = userInfo.data?.idToken;
      console.log("idtoken: ", idToken)
      if (!idToken) {
        throw new Error('No ID token received from Google');
      }

      const response = await apiClient.post('/auth/google', {
        idToken,
        deviceName: `${Platform.OS} ${Platform.Version}`,
      });

      if (response.data.success) {
        const { tokens, user } = response.data.data;
        await tokenService.saveTokens(tokens.accessToken, tokens.refreshToken);
        useAuthStore.getState().setUser(user);
        return { user, success: true };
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

  async getProfile() {
    try {
      const response = await apiClient.get('/user/me');
      return response.data;
    } catch (error) {
      console.error('Get Profile Error:', error);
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

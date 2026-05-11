// tokenService.ts
import * as SecureStore from 'expo-secure-store';
import { jwtDecode } from 'jwt-decode';

const ACCESS_TOKEN_KEY = 'gimo_access_token';
const REFRESH_TOKEN_KEY = 'gimo_refresh_token';

export const tokenService = {
  async saveTokens(accessToken: string, refreshToken?: string) {
    try {
      if (accessToken) {
        await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
      }
      if (refreshToken) {
        await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
      }
    } catch (error) {
      console.error('[TokenService] Failed to save tokens:', error);
      throw error;
    }
  },

  async getAccessToken() {
    try {
      return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    } catch (error) {
      console.error('[TokenService] Failed to get access token:', error);
      return null;
    }
  },

  async getRefreshToken() {
    try {
      return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('[TokenService] Failed to get refresh token:', error);
      return null;
    }
  },

  async removeTokens() {
    try {
      await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
      await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
    } catch (error) {
      console.error('[TokenService] Failed to remove tokens:', error);
    }
  },

  isTokenExpired(token: string | null): boolean {
    if (!token) return true;
    try {
      const decoded = jwtDecode<{ exp?: number }>(token);
      if (!decoded.exp) return true;
      return decoded.exp < Date.now() / 1000;
    } catch {
      return true;
    }
  },

  async hasValidAccessToken(): Promise<boolean> {
    const token = await this.getAccessToken();
    return !this.isTokenExpired(token);
  },

  storage: {
    getItem: async (name: string) => {
      try {
        const value = await SecureStore.getItemAsync(name);
        return value ? JSON.parse(value) : null;
      } catch {
        return null;
      }
    },
    setItem: async (name: string, value: any) => {
      await SecureStore.setItemAsync(name, JSON.stringify(value));
    },
    removeItem: async (name: string) => {
      await SecureStore.deleteItemAsync(name);
    },
  },
};
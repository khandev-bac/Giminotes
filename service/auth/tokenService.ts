import * as SecureStore from 'expo-secure-store';
import { jwtDecode } from 'jwt-decode';

const ACCESS_TOKEN_KEY = 'gimo_access_token';
const REFRESH_TOKEN_KEY = 'gimo_refresh_token';

export const tokenService = {
  async saveTokens(accessToken: string, refreshToken: string) {
    await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
  },

  async getAccessToken() {
    return await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
  },

  async getRefreshToken() {
    return await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
  },

  async removeTokens() {
    await SecureStore.deleteItemAsync(ACCESS_TOKEN_KEY);
    await SecureStore.deleteItemAsync(REFRESH_TOKEN_KEY);
  },

  isTokenExpired(token: string): boolean {
    try {
      const decoded = jwtDecode(token);
      if (!decoded.exp) return true;
      
      const currentTime = Date.now() / 1000;
      return decoded.exp < currentTime;
    } catch (error) {
      return true;
    }
  },

  async hasValidAccessToken(): Promise<boolean> {
    const token = await this.getAccessToken();
    if (!token) return false;
    return !this.isTokenExpired(token);
  },

  // Storage adapter for Zustand persist middleware
  storage: {
    getItem: async (name: string) => {
      const value = await SecureStore.getItemAsync(name);
      return value ? JSON.parse(value) : null;
    },
    setItem: async (name: string, value: any) => {
      await SecureStore.setItemAsync(name, JSON.stringify(value));
    },
    removeItem: async (name: string) => {
      await SecureStore.deleteItemAsync(name);
    },
  },
};

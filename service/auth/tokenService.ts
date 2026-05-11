import * as SecureStore from 'expo-secure-store';
import { jwtDecode } from 'jwt-decode';

const ACCESS_TOKEN_KEY = 'gimo_access_token';
const REFRESH_TOKEN_KEY = 'gimo_refresh_token';

export const tokenService = {
  async saveTokens(accessToken: string, refreshToken?: string) {
    console.log('[TokenService] Saving tokens...');
    if (accessToken) {
      await SecureStore.setItemAsync(ACCESS_TOKEN_KEY, accessToken);
    }
    if (refreshToken) {
      await SecureStore.setItemAsync(REFRESH_TOKEN_KEY, refreshToken);
      console.log('[TokenService] Refresh token saved');
    } else {
      console.log('[TokenService] No refresh token provided to save');
    }
  },

  async getAccessToken() {
    const token = await SecureStore.getItemAsync(ACCESS_TOKEN_KEY);
    return token;
  },

  async getRefreshToken() {
    const token = await SecureStore.getItemAsync(REFRESH_TOKEN_KEY);
    console.log(`[TokenService] Retrieved refresh token: ${token ? 'exists (length: ' + token.length + ')' : 'null/empty'}`);
    return token;
  },

  async removeTokens() {
    console.log('[TokenService] Removing tokens');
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
    if (!token) {
      console.log('[TokenService] No access token found');
      return false;
    }
    const expired = this.isTokenExpired(token);
    if (expired) {
      console.log('[TokenService] Access token expired');
    }
    return !expired;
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

import axios from 'axios';
import { tokenService } from '../auth/tokenService';
import { Platform } from 'react-native';

// Use localhost for iOS simulator and 10.0.2.2 for Android emulator
const BASE_URL = Platform.select({
  ios: 'http://localhost:3000/api/v1',
  android: 'http://10.0.2.2:3000/api/v1',
  default: 'http://172.18.78.246:3000/api/v1',
});

const apiClient = axios.create({
  baseURL: "http://172.18.78.246:3000/api/v1",
  timeout: 10000, // 10 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add the access token
apiClient.interceptors.request.use(
  async (config) => {
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);

    // If Authorization is already set (e.g. in a retry), don't overwrite it
    if (config.headers.Authorization) {
      return config;
    }

    const token = await tokenService.getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    console.error(`[API Request Error]`, error);
    return Promise.reject(error);
  }
);

// Response interceptor to handle token expiration (401 errors)
apiClient.interceptors.response.use(
  (response) => {
    console.log(`[API Response] ${response.status} ${response.config.url}`);
    return response;
  },
  async (error) => {
    console.error(`[API Response Error] ${error.response?.status} ${error.config?.url}`, error.response?.data);
    const originalRequest = error.config;

    // If error is 401 and we haven't retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      console.log(`[API Response] 401 detected for ${originalRequest.url}, attempting token refresh...`);

      try {
        const refreshToken = await tokenService.getRefreshToken();
        if (refreshToken) {
          // Attempt to refresh token
          const response = await axios.post(`${BASE_URL}/auth/refresh`, {
            refreshToken,
          });

          if (response.data.success) {
            console.log('[API Response] Token refresh successful');

            // Handle the structure: response.data.data.tokens.accessToken
            const data = response.data.data?.data || response.data.data || response.data;
            const tokens = data?.tokens || data;

            const accessToken = tokens?.accessToken || tokens?.access_token;
            const newRefreshToken = tokens?.refreshToken || tokens?.refresh_token;

            if (accessToken) {
              const oldRefreshToken = await tokenService.getRefreshToken();
              const refreshTokenToSave = newRefreshToken || oldRefreshToken;

              if (refreshTokenToSave) {
                await tokenService.saveTokens(accessToken, refreshTokenToSave);
              }

              // Retry original request with new token
              console.log(`[API Response] Retrying original request: ${originalRequest.url}`);
              originalRequest.headers.Authorization = `Bearer ${accessToken}`;
              return apiClient(originalRequest);
            } else {
              console.error('[API Response] Refresh succeeded but no access token found in response');
            }
          } else {
            console.error('[API Response] Refresh failed with success=false', response.data);
          }
        } else {
          console.warn('[API Response] No refresh token available in storage');
        }
      } catch (refreshError: any) {
        console.error('[API Response] Refresh token request failed:', refreshError.message);
        // If refresh fails, clear tokens and let the app handle logout
        await tokenService.removeTokens();
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;

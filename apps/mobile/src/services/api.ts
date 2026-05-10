import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const getExpoHost = () => {
  const host =
    Constants.manifest?.debuggerHost ||
    (Constants.expoConfig?.extra as any)?.packagerHost ||
    '';
  if (!host) return null;
  const hostname = host.split(':')[0];
  return `http://${hostname}:3002`;
};

const rawApiBase =
  process.env.EXPO_PUBLIC_API_URL ||
  getExpoHost() ||
  (Platform.OS === 'android' ? 'http://10.0.2.2:3002' : 'http://localhost:3002');

// Ensure the client includes the server's global `/api` prefix
const API_URL = rawApiBase.endsWith('/api') ? rawApiBase : `${rawApiBase.replace(/\/$/, '')}/api`;

const apiClient = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const setAuthToken = (token: string | null) => {
    if (token) {
        apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
        delete apiClient.defaults.headers.common['Authorization'];
    }
};

apiClient.interceptors.response.use(
  response => response,
  async error => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      originalRequest &&
      !originalRequest._retry &&
      originalRequest.url &&
      !originalRequest.url.startsWith('/auth')
    ) {
      originalRequest._retry = true;
      const refreshToken = await AsyncStorage.getItem('refresh_token');
      if (!refreshToken) {
        return Promise.reject(error);
      }

      try {
        const refreshResponse = await apiClient.post('/auth/refresh', {
          refresh_token: refreshToken,
        });
        const { access_token, refresh_token } = refreshResponse.data;
        await AsyncStorage.setItem('access_token', access_token);
        if (refresh_token) {
          await AsyncStorage.setItem('refresh_token', refresh_token);
        }
        setAuthToken(access_token);
        originalRequest.headers = {
          ...originalRequest.headers,
          Authorization: `Bearer ${access_token}`,
        };
        return apiClient(originalRequest);
      } catch (refreshError) {
        await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user']);
        setAuthToken(null);
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;

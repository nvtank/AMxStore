import AsyncStorage from '@react-native-async-storage/async-storage';
import apiClient, { setAuthToken } from './api';

export interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: {
    id: string;
    email: string;
    name: string;
    role: string;
  };
}

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/login', { email, password });
  const data = response.data;
  await AsyncStorage.setItem('access_token', data.access_token);
  await AsyncStorage.setItem('refresh_token', data.refresh_token);
  await AsyncStorage.setItem('user', JSON.stringify(data.user));
  setAuthToken(data.access_token);
  return data;
};

export const register = async (email: string, password: string, name?: string): Promise<AuthResponse> => {
  const response = await apiClient.post<AuthResponse>('/auth/register', { email, password, name });
  const data = response.data;
  await AsyncStorage.setItem('access_token', data.access_token);
  await AsyncStorage.setItem('refresh_token', data.refresh_token);
  await AsyncStorage.setItem('user', JSON.stringify(data.user));
  setAuthToken(data.access_token);
  return data;
};

export const logout = async () => {
  try {
    await apiClient.post('/auth/logout');
  } catch {
    // ignore logout API errors
  }
  await AsyncStorage.multiRemove(['access_token', 'refresh_token', 'user']);
  setAuthToken(null);
};

export const getStoredToken = async (): Promise<string | null> => {
  return AsyncStorage.getItem('access_token');
};

export const getStoredUser = async () => {
  const userStr = await AsyncStorage.getItem('user');
  return userStr ? JSON.parse(userStr) : null;
};

export const refreshAccessToken = async (): Promise<string | null> => {
  try {
    const refreshToken = await AsyncStorage.getItem('refresh_token');
    if (!refreshToken) return null;

    const response = await apiClient.post('/auth/refresh', { refresh_token: refreshToken });
    const { access_token, refresh_token } = response.data;
    await AsyncStorage.setItem('access_token', access_token);
    await AsyncStorage.setItem('refresh_token', refresh_token);
    setAuthToken(access_token);
    return access_token;
  } catch {
    await logout();
    return null;
  }
};

export const changePassword = async (email: string, oldPassword: string, newPassword: string) => {
  const response = await apiClient.post('/auth/change-password', { email, oldPassword, newPassword });
  return response.data;
};

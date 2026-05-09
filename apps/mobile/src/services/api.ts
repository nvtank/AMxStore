import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const getExpoHost = () => {
  const host =
    Constants.manifest?.debuggerHost ||
    (Constants.expoConfig?.extra as any)?.packagerHost ||
    '';
  if (!host) return null;
  const hostname = host.split(':')[0];
  return `http://${hostname}:3001`;
};

const API_URL =
  process.env.EXPO_PUBLIC_API_URL ||
  getExpoHost() ||
  (Platform.OS === 'android' ? 'http://10.0.2.2:3001' : 'http://localhost:3001');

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

export default apiClient;

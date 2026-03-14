import apiClient, { setAuthToken } from './api';
import { AuthResponse } from '@amx/common';

export const login = async (email: string, password: string): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', { email, password });
    const data = response.data;
    setAuthToken(data.accessToken);
    return data;
};

export const register = async (email: string, password: string, name?: string): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/register', { email, password, name });
    const data = response.data;
    setAuthToken(data.accessToken);
    return data;
};

export const logout = () => {
    setAuthToken(null);
};

import React, { createContext, useContext, useState, useEffect } from 'react';
import { getStoredToken, refreshAccessToken, setAuthToken } from '../services/auth';
import { setAuthToken as setApiAuthToken } from '../services/api';

interface AuthContextData {
  isAuthenticated: boolean;
  isLoading: boolean;
  login: () => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export const AuthProvider: React.FC<{children: React.ReactNode}> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const token = await getStoredToken();
        if (token) {
          setApiAuthToken(token);
          setIsAuthenticated(true);
        } else {
          const newToken = await refreshAccessToken();
          if (newToken) {
            setIsAuthenticated(true);
          }
        }
      } catch (e) {
        console.log('Auth check error', e);
      } finally {
        setIsLoading(false);
      }
    };
    checkAuth();
  }, []);

  const login = () => setIsAuthenticated(true);
  const logout = () => setIsAuthenticated(false);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

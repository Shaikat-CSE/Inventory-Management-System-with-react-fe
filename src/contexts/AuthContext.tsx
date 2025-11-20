import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import apiService from '../services/api';

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const token = localStorage.getItem('access_token');
      const userData = localStorage.getItem('user');

      if (token && userData) {
        try {
          const currentUser = await apiService.getCurrentUser();
          setUser(currentUser);
          // Auto-select tenant for non–super-admin users
          if (currentUser.role !== 'super_admin' && (currentUser as any).tenant) {
            localStorage.setItem('store_id', String((currentUser as any).tenant));
            if ((currentUser as any).tenant_name) {
              localStorage.setItem('store_name', String((currentUser as any).tenant_name));
            }
          }
        } catch (error) {
          // Token is invalid, clear storage
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          localStorage.removeItem('user');
          localStorage.removeItem('store_id');
          localStorage.removeItem('store_name');
        }
      }
      setLoading(false);
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const response = await apiService.login({ email, password });
      
      localStorage.setItem('access_token', response.access_token);
      localStorage.setItem('refresh_token', response.refresh_token);
      localStorage.setItem('user', JSON.stringify(response.user));
      
      // Auto-select tenant for non–super-admin users
      if (response.user.role !== 'super_admin' && (response.user as any).tenant) {
        localStorage.setItem('store_id', String((response.user as any).tenant));
        if ((response.user as any).tenant_name) {
          localStorage.setItem('store_name', String((response.user as any).tenant_name));
        }
      }

      setUser(response.user);
    } catch (error) {
      throw error;
    }
  };

  const logout = async () => {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      localStorage.removeItem('store_id');
      localStorage.removeItem('store_name');
    }
  };

  const updateUser = (userData: User) => {
    setUser(userData);
    localStorage.setItem('user', JSON.stringify(userData));
    // Keep store selection in sync for non–super-admin users
    if (userData.role !== 'super_admin' && (userData as any).tenant) {
      localStorage.setItem('store_id', String((userData as any).tenant));
      if ((userData as any).tenant_name) {
        localStorage.setItem('store_name', String((userData as any).tenant_name));
      }
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    login,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

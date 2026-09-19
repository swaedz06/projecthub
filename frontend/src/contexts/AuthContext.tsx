import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';
import { User, Role } from '../types';

interface AuthContextType {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  registerStudent: (formData: any) => Promise<void>;
  googleSignIn: (credential: string) => Promise<void>;
  adminGoogleSignIn: (data: { credential?: string; email?: string }) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
  updateUserInContext: (updated: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('projecthub_token'));
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const saveAuth = (newToken: string, newUser: User) => {
    setToken(newToken);
    setUser(newUser);
    localStorage.setItem('projecthub_token', newToken);
    localStorage.setItem('projecthub_user', JSON.stringify(newUser));
  };

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('projecthub_token');
    localStorage.removeItem('projecthub_user');
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await api.get('/auth/me');
      if (res.data?.user) {
        setUser(res.data.user);
        localStorage.setItem('projecthub_user', JSON.stringify(res.data.user));
      }
    } catch (err) {
      console.error('Failed to reload user session:', err);
      logout();
    }
  }, [logout]);

  useEffect(() => {
    const initAuth = async () => {
      const savedToken = localStorage.getItem('projecthub_token');
      if (savedToken) {
        try {
          const res = await api.get('/auth/me');
          if (res.data?.user) {
            setUser(res.data.user);
          } else {
            logout();
          }
        } catch {
          logout();
        }
      }
      setIsLoading(false);
    };

    initAuth();

    const handleAuthExpired = () => {
      logout();
    };

    window.addEventListener('projecthub:auth_expired', handleAuthExpired);
    return () => {
      window.removeEventListener('projecthub:auth_expired', handleAuthExpired);
    };
  }, [logout]);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    saveAuth(res.data.token, res.data.user);
  };

  const registerStudent = async (formData: any) => {
    const res = await api.post('/auth/register', formData);
    saveAuth(res.data.token, res.data.user);
  };

  const googleSignIn = async (credential: string) => {
    const res = await api.post('/auth/google', { credential });
    saveAuth(res.data.token, res.data.user);
  };

  const adminGoogleSignIn = async (data: { credential?: string; email?: string }) => {
    const res = await api.post('/auth/admin-login', data);
    saveAuth(res.data.token, res.data.user);
  };

  const updateUserInContext = (updated: Partial<User>) => {
    setUser((prev) => (prev ? { ...prev, ...updated } : null));
  };

  const isAuthenticated = !!token && !!user;
  const isAdmin = user?.role === 'ADMIN';

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated,
        isAdmin,
        isLoading,
        login,
        registerStudent,
        googleSignIn,
        adminGoogleSignIn,
        logout,
        refreshUser,
        updateUserInContext,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

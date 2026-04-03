import React, { createContext, useContext, useState, useEffect } from 'react';
import * as authService from '../services/auth.service';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'patient' | 'doctor';
  phone?: string;
  specialization?: string;
  experience?: number;
  qualification?: string;
  registrationNumber?: string;
  upiId?: string;
  consultationFee?: number;
  rating?: number;
  totalPatients?: number;
  profileImage?: string;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: 'patient' | 'doctor';
  phone: string;
  specialization?: string;
  experience?: number;
  qualification?: string;
  registrationNumber?: string;
  upiId?: string;
  consultationFee?: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: RegisterData) => Promise<boolean>;
  logout: () => void;
  updateProfile: (userData: Partial<User>) => Promise<boolean>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Load user from localStorage and verify token
    const initAuth = async () => {
      const savedUser = authService.getStoredUser();
      const token = authService.getToken();

      if (savedUser && token) {
        // Set user from localStorage immediately for better UX
        setUser(savedUser);
        
        try {
          // Verify token is still valid by fetching profile
          const response = await authService.getProfile();
          if (response.success && response.user) {
            const userData = {
              id: response.user._id || response.user.id || savedUser.id,
              ...response.user,
            };
            setUser(userData);
            authService.setStoredUser(userData);
          }
        } catch (error) {
          // If backend is not reachable, keep the cached user
          // Only logout if it's a 401 (unauthorized) error
          const isUnauthorized = (error as any)?.response?.status === 401;
          if (isUnauthorized) {
            authService.logout();
            setUser(null);
          }
          // Otherwise, keep using cached user data
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const response = await authService.login({ email, password });
      
      if (response.success && response.token && response.user) {
        // Store token
        authService.setToken(response.token);
        
        // Format user data
        const userData = {
          id: response.user._id || response.user.id || '',
          ...response.user,
        };
        
        setUser(userData);
        authService.setStoredUser(userData);
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Login error:', error);
      return false;
    }
  };

  const register = async (userData: RegisterData): Promise<boolean> => {
    try {
      const response = await authService.register(userData);
      
      if (response.success && response.token && response.user) {
        // Store token
        authService.setToken(response.token);
        
        // Format user data
        const formattedUser = {
          id: response.user._id || response.user.id || '',
          ...response.user,
        };
        
        setUser(formattedUser);
        authService.setStoredUser(formattedUser);
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Registration error:', error);
      return false;
    }
  };

  const logout = () => {
    authService.logout();
    setUser(null);
  };

  const updateProfile = async (userData: Partial<User>): Promise<boolean> => {
    try {
      const response = await authService.updateProfile(userData);
      
      if (response.success && response.user) {
        const updatedUser = {
          id: response.user._id || response.user.id || user?.id || '',
          ...response.user,
        };
        
        setUser(updatedUser);
        authService.setStoredUser(updatedUser);
        return true;
      }
      return false;
    } catch (error: any) {
      console.error('Update profile error:', error);
      return false;
    }
  };

  const refreshUser = async (): Promise<void> => {
    try {
      const response = await authService.getProfile();
      if (response.success && response.user) {
        const userData = {
          id: response.user._id || response.user.id || user?.id || '',
          ...response.user,
        };
        setUser(userData);
        authService.setStoredUser(userData);
      }
    } catch (error) {
      console.error('Refresh user error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

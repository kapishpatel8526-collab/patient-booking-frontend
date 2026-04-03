import api from './api';

export interface User {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  role: 'patient' | 'doctor';
  phone?: string;
  profileImage?: string;
  // Doctor-specific fields
  specialization?: string;
  experience?: number;
  qualification?: string;
  registrationNumber?: string;
  upiId?: string;
  consultationFee?: number;
  rating?: number;
  totalPatients?: number;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: 'patient' | 'doctor';
  phone: string;
  // Doctor fields (optional)
  specialization?: string;
  experience?: number;
  qualification?: string;
  registrationNumber?: string;
  upiId?: string;
  consultationFee?: number;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface LoginResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export interface RegisterResponse {
  success: boolean;
  message: string;
  token: string;
  user: User;
}

export interface ProfileResponse {
  success: boolean;
  user: User;
}

// Register new user
export const register = async (data: RegisterData): Promise<RegisterResponse> => {
  const response = await api.post<RegisterResponse>('/auth/register', data);
  return response.data;
};

// Login user
export const login = async (data: LoginData): Promise<LoginResponse> => {
  const response = await api.post<LoginResponse>('/auth/login', data);
  return response.data;
};

// Get current user profile
export const getProfile = async (): Promise<ProfileResponse> => {
  const response = await api.get<ProfileResponse>('/auth/profile');
  return response.data;
};

// Update user profile
export const updateProfile = async (data: Partial<User>): Promise<ProfileResponse> => {
  const response = await api.put<ProfileResponse>('/auth/profile', data);
  return response.data;
};

// Change password
export const changePassword = async (oldPassword: string, newPassword: string): Promise<any> => {
  const response = await api.put('/auth/password', {
    oldPassword,
    newPassword,
  });
  return response.data;
};

// Logout (client-side only)
export const logout = (): void => {
  localStorage.removeItem('sehat_token');
  localStorage.removeItem('sehat_user');
};

// Check if user is authenticated
export const isAuthenticated = (): boolean => {
  const token = localStorage.getItem('sehat_token');
  return !!token;
};

// Get stored token
export const getToken = (): string | null => {
  return localStorage.getItem('sehat_token');
};

// Store token
export const setToken = (token: string): void => {
  localStorage.setItem('sehat_token', token);
};

// Get stored user
export const getStoredUser = (): User | null => {
  const userStr = localStorage.getItem('sehat_user');
  if (userStr) {
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }
  return null;
};

// Store user
export const setStoredUser = (user: User): void => {
  localStorage.setItem('sehat_user', JSON.stringify(user));
};

// Default export as a service object
const authService = {
  register,
  login,
  getProfile,
  updateProfile,
  changePassword,
  logout,
  isAuthenticated,
  getToken,
  setToken,
  getStoredUser,
  setStoredUser,
};

export default authService;

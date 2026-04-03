import api from './api';

export interface Doctor {
  _id: string;
  name: string;
  email: string;
  phone: string;
  specialization: string;
  experience: number;
  qualification: string;
  registrationNumber: string;
  upiId: string;
  consultationFee: number;
  rating: number;
  totalPatients: number;
  profileImage?: string;
}

export interface DoctorDashboardStats {
  totalAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
  totalEarnings: number;
  todayAppointments: number;
  totalPatients: number;
}

export interface Patient {
  _id: string;
  name: string;
  email: string;
  phone: string;
  appointmentCount: number;
  lastAppointment?: string;
}

// Get all doctors (with optional filters)
export const getDoctors = async (params?: {
  specialization?: string;
  page?: number;
  limit?: number;
}): Promise<any> => {
  const response = await api.get('/doctors', { params });
  return response.data;
};

// Get single doctor by ID
export const getDoctorById = async (id: string): Promise<any> => {
  const response = await api.get(`/doctors/${id}`);
  return response.data;
};

// Get doctor dashboard stats (Doctor only)
export const getDoctorDashboard = async (): Promise<any> => {
  const response = await api.get('/doctors/dashboard/stats');
  return response.data;
};

// Get doctor's patients (Doctor only)
export const getDoctorPatients = async (params?: {
  page?: number;
  limit?: number;
}): Promise<any> => {
  const response = await api.get('/doctors/my/patients', { params });
  return response.data;
};

// Update doctor availability (Doctor only)
export const updateAvailability = async (availability: any): Promise<any> => {
  const response = await api.put('/doctors/availability', { availability });
  return response.data;
};

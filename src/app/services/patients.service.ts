import api from './api';

export interface PatientDashboardStats {
  totalAppointments: number;
  upcomingAppointments: number;
  completedAppointments: number;
  activePrescriptions: number;
  lastAppointment?: {
    doctorName: string;
    date: string;
    diagnosis?: string;
  };
}

export interface MedicalHistory {
  appointments: Array<{
    _id: string;
    appointmentNumber: string;
    doctorName: string;
    appointmentDate: string;
    diagnosis?: string;
    prescriptions?: any;
  }>;
}

// Get patient dashboard stats (Patient only)
export const getPatientDashboard = async (): Promise<any> => {
  const response = await api.get('/patients/dashboard/stats');
  return response.data;
};

// Get patient prescriptions (Patient only)
export const getPatientPrescriptions = async (params?: {
  page?: number;
  limit?: number;
}): Promise<any> => {
  const response = await api.get('/patients/prescriptions', { params });
  return response.data;
};

// Get patient medical history (Patient only)
export const getPatientMedicalHistory = async (): Promise<any> => {
  const response = await api.get('/patients/medical-history');
  return response.data;
};

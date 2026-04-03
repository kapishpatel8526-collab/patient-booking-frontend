import api from './api';

export interface Appointment {
  _id: string;
  appointmentNumber: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  doctorId: string;
  doctorName: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected' | 'completed' | 'cancelled';
  appointmentDate?: string;
  appointmentTime?: string;
  preferredDate?: string;
  paymentStatus: 'pending' | 'paid' | 'refunded';
  amount: number;
  transactionId?: string;
  rejectionReason?: string;
  prescriptionId?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Prescription {
  _id: string;
  appointmentId: string;
  doctorId: string;
  patientId: string;
  medicines: Array<{
    name: string;
    dosage: string;
    duration: string;
    instructions: string;
  }>;
  diagnosis: string;
  notes: string;
  nextVisitDate?: string;
  createdAt: string;
}

export interface CreateAppointmentData {
  doctorId: string;
  reason: string;
  preferredDate?: Date | string;
}

export interface UpdateStatusData {
  status: 'approved' | 'rejected' | 'completed' | 'cancelled';
  appointmentDate?: string;
  appointmentTime?: string;
  rejectionReason?: string;
}

export interface UpdatePaymentData {
  transactionId: string;
}

export interface AddPrescriptionData {
  medicines: Array<{
    name: string;
    dosage: string;
    duration: string;
    instructions: string;
  }>;
  diagnosis: string;
  notes: string;
  nextVisitDate?: string;
}

// Create new appointment
export const createAppointment = async (data: CreateAppointmentData): Promise<any> => {
  const response = await api.post('/appointments', data);
  return response.data;
};

// Get all appointments (with optional filters)
export const getAppointments = async (params?: {
  status?: string;
  page?: number;
  limit?: number;
}): Promise<any> => {
  const response = await api.get('/appointments', { params });
  return response.data;
};

// Get single appointment by ID
export const getAppointmentById = async (id: string): Promise<any> => {
  const response = await api.get(`/appointments/${id}`);
  return response.data;
};

// Update appointment status (Doctor only)
export const updateAppointmentStatus = async (
  id: string,
  data: UpdateStatusData
): Promise<any> => {
  const response = await api.put(`/appointments/${id}/status`, data);
  return response.data;
};

// Update payment status (Patient only)
export const updatePaymentStatus = async (
  id: string,
  data: UpdatePaymentData
): Promise<any> => {
  const response = await api.put(`/appointments/${id}/payment`, data);
  return response.data;
};

// Generate payment QR code
export const getPaymentQRCode = async (id: string): Promise<any> => {
  const response = await api.get(`/appointments/${id}/payment-qr`);
  return response.data;
};

// Download appointment PDF
export const downloadAppointmentPDF = async (id: string): Promise<void> => {
  const response = await api.get(`/appointments/${id}/download`, {
    responseType: 'blob',
  });
  
  // Create blob link to download
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `appointment_${id}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

// Add prescription (Doctor only)
export const addPrescription = async (
  appointmentId: string,
  data: AddPrescriptionData
): Promise<any> => {
  const response = await api.post(`/appointments/${appointmentId}/prescription`, data);
  return response.data;
};

// Download prescription PDF
export const downloadPrescriptionPDF = async (appointmentId: string): Promise<void> => {
  const response = await api.get(`/appointments/${appointmentId}/prescription/download`, {
    responseType: 'blob',
  });
  
  // Create blob link to download
  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', `prescription_${appointmentId}.pdf`);
  document.body.appendChild(link);
  link.click();
  link.remove();
};

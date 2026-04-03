import React, { createContext, useContext, useState, useEffect } from 'react';
import * as appointmentsService from '../services/appointments.service';

export interface Appointment {
  _id: string;
  id?: string;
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
  paymentStatus: 'pending' | 'paid' | 'refunded';
  amount: number;
  transactionId?: string;
  rejectionReason?: string;
  prescriptionId?: string;
  createdAt: string;
  updatedAt?: string;
  prescription?: {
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
  };
}

interface CreateAppointmentData {
  doctorId: string;
  reason: string;
}

interface AppointmentContextType {
  appointments: Appointment[];
  loading: boolean;
  createAppointment: (data: CreateAppointmentData) => Promise<any>;
  fetchAppointments: (filters?: { status?: string }) => Promise<void>;
  updateAppointmentStatus: (
    id: string,
    status: 'approved' | 'rejected' | 'completed' | 'cancelled',
    appointmentDate?: string,
    appointmentTime?: string,
    rejectionReason?: string
  ) => Promise<boolean>;
  updatePaymentStatus: (id: string, transactionId: string) => Promise<boolean>;
  addPrescription: (appointmentId: string, prescription: any) => Promise<boolean>;
  getPaymentQRCode: (id: string) => Promise<any>;
  downloadAppointmentPDF: (id: string) => Promise<void>;
  downloadPrescriptionPDF: (appointmentId: string) => Promise<void>;
  getAppointmentsByPatient: (patientId: string) => Appointment[];
  getAppointmentsByDoctor: (doctorId: string) => Appointment[];
}

const AppointmentContext = createContext<AppointmentContextType | undefined>(undefined);

export const AppointmentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  // Don't fetch appointments automatically on mount
  // Pages should call fetchAppointments when needed

  const fetchAppointments = async (filters?: { status?: string }): Promise<void> => {
    try {
      setLoading(true);
      const response = await appointmentsService.getAppointments(filters);
      
      console.log('Fetch appointments response:', response);
      
      if (response.success && response.data?.appointments) {
        // Normalize appointment IDs
        const normalizedAppointments = response.data.appointments.map((app: any) => ({
          ...app,
          id: app._id,
        }));
        console.log('Normalized appointments:', normalizedAppointments);
        console.log('Sample appointment with prescription check:', {
          hasAnyPrescriptions: normalizedAppointments.some((a: any) => a.prescription),
          firstWithPrescription: normalizedAppointments.find((a: any) => a.prescription),
        });
        setAppointments(normalizedAppointments);
      }
    } catch (error) {
      console.error('Fetch appointments error:', error);
      // Keep existing appointments on error
    } finally {
      setLoading(false);
    }
  };

  const createAppointment = async (data: CreateAppointmentData): Promise<any> => {
    try {
      const response = await appointmentsService.createAppointment(data);
      
      if (response.success && response.appointment) {
        const newAppointment = {
          ...response.appointment,
          id: response.appointment._id,
        };
        setAppointments(prev => [...prev, newAppointment]);
        return response;
      }
      return response;
    } catch (error: any) {
      console.error('Create appointment error:', error);
      throw error;
    }
  };

  const updateAppointmentStatus = async (
    id: string,
    status: 'approved' | 'rejected' | 'completed' | 'cancelled',
    appointmentDate?: string,
    appointmentTime?: string,
    rejectionReason?: string
  ): Promise<boolean> => {
    try {
      const response = await appointmentsService.updateAppointmentStatus(id, {
        status,
        appointmentDate,
        appointmentTime,
        rejectionReason,
      });

      if (response.success && response.appointment) {
        setAppointments(prev =>
          prev.map(app =>
            app._id === id || app.id === id
              ? { ...response.appointment, id: response.appointment._id }
              : app
          )
        );
        return true;
      }
      return false;
    } catch (error) {
      console.error('Update appointment status error:', error);
      return false;
    }
  };

  const updatePaymentStatus = async (id: string, transactionId: string): Promise<boolean> => {
    try {
      const response = await appointmentsService.updatePaymentStatus(id, { transactionId });

      if (response.success && response.appointment) {
        setAppointments(prev =>
          prev.map(app =>
            app._id === id || app.id === id
              ? { ...response.appointment, id: response.appointment._id }
              : app
          )
        );
        return true;
      }
      return false;
    } catch (error) {
      console.error('Update payment status error:', error);
      return false;
    }
  };

  const addPrescription = async (appointmentId: string, prescriptionData: any): Promise<boolean> => {
    try {
      const response = await appointmentsService.addPrescription(appointmentId, prescriptionData);

      console.log('Add prescription response:', response);

      if (response.success) {
        // If the backend returns the updated appointment, use it directly
        if (response.appointment) {
          const updatedAppointment = {
            ...response.appointment,
            id: response.appointment._id,
          };
          console.log('Updated appointment with prescription:', updatedAppointment);
          setAppointments(prev =>
            prev.map(app =>
              app._id === appointmentId || app.id === appointmentId
                ? updatedAppointment
                : app
            )
          );
        } else {
          // Otherwise, refresh all appointments
          await fetchAppointments();
        }
        return true;
      }
      return false;
    } catch (error) {
      console.error('Add prescription error:', error);
      return false;
    }
  };

  const getPaymentQRCode = async (id: string): Promise<any> => {
    try {
      const response = await appointmentsService.getPaymentQRCode(id);
      return response;
    } catch (error) {
      console.error('Get payment QR code error:', error);
      throw error;
    }
  };

  const downloadAppointmentPDF = async (id: string): Promise<void> => {
    try {
      await appointmentsService.downloadAppointmentPDF(id);
    } catch (error) {
      console.error('Download appointment PDF error:', error);
      throw error;
    }
  };

  const downloadPrescriptionPDF = async (appointmentId: string): Promise<void> => {
    try {
      await appointmentsService.downloadPrescriptionPDF(appointmentId);
    } catch (error) {
      console.error('Download prescription PDF error:', error);
      throw error;
    }
  };

  const getAppointmentsByPatient = (patientId: string): Appointment[] => {
    console.log('🔍 Getting appointments for PATIENT:', patientId);
    console.log('📋 Total appointments in context:', appointments.length);
    if (appointments.length > 0) {
      console.log('📋 Sample appointment IDs:', {
        patientId: appointments[0].patientId,
        doctorId: appointments[0].doctorId,
        _id: appointments[0]._id
      });
    }
    const filtered = appointments.filter(app => {
      const appPatientId = app.patientId?.toString();
      const compareId = patientId?.toString();
      const match = appPatientId === compareId;
      if (match) console.log('✅ Match found:', app.appointmentNumber);
      return match;
    });
    console.log('✅ Filtered patient appointments:', filtered.length);
    return filtered;
  };

  const getAppointmentsByDoctor = (doctorId: string): Appointment[] => {
    console.log('🔍 Getting appointments for DOCTOR:', doctorId);
    console.log('📋 Total appointments in context:', appointments.length);
    if (appointments.length > 0) {
      console.log('📋 Sample appointment IDs:', {
        patientId: appointments[0].patientId,
        doctorId: appointments[0].doctorId,
        _id: appointments[0]._id
      });
    }
    const filtered = appointments.filter(app => {
      const appDoctorId = app.doctorId?.toString();
      const compareId = doctorId?.toString();
      const match = appDoctorId === compareId;
      if (match) console.log('✅ Match found:', app.appointmentNumber);
      return match;
    });
    console.log('✅ Filtered doctor appointments:', filtered.length);
    return filtered;
  };

  return (
    <AppointmentContext.Provider
      value={{
        appointments,
        loading,
        createAppointment,
        fetchAppointments,
        updateAppointmentStatus,
        updatePaymentStatus,
        addPrescription,
        getPaymentQRCode,
        downloadAppointmentPDF,
        downloadPrescriptionPDF,
        getAppointmentsByPatient,
        getAppointmentsByDoctor,
      }}
    >
      {children}
    </AppointmentContext.Provider>
  );
};

export const useAppointments = () => {
  const context = useContext(AppointmentContext);
  if (context === undefined) {
    throw new Error('useAppointments must be used within an AppointmentProvider');
  }
  return context;
};

import { createBrowserRouter } from 'react-router';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import AuthCallback from './pages/AuthCallback';
import PatientDashboard from './pages/patient/PatientDashboard';
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import BookAppointment from './pages/patient/BookAppointment';
import AppointmentHistory from './pages/patient/AppointmentHistory';
import PatientProfile from './pages/patient/PatientProfile';
import DoctorAppointments from './pages/doctor/DoctorAppointments';
import DoctorPatients from './pages/doctor/DoctorPatients';
import DoctorProfile from './pages/doctor/DoctorProfile';
import NotFound from './pages/NotFound';

export const router = createBrowserRouter([
  {
    path: '/',
    Component: LandingPage,
  },
  {
    path: '/login',
    Component: LoginPage,
  },
  {
    path: '/register',
    Component: RegisterPage,
  },
  {
    path: '/auth/callback',
    Component: AuthCallback,
  },
  {
    path: '/patient/dashboard',
    Component: PatientDashboard,
  },
  {
    path: '/patient/book-appointment',
    Component: BookAppointment,
  },
  {
    path: '/patient/appointments',
    Component: AppointmentHistory,
  },
  {
    path: '/patient/profile',
    Component: PatientProfile,
  },
  {
    path: '/doctor/dashboard',
    Component: DoctorDashboard,
  },
  {
    path: '/doctor/appointments',
    Component: DoctorAppointments,
  },
  {
    path: '/doctor/patients',
    Component: DoctorPatients,
  },
  {
    path: '/doctor/profile',
    Component: DoctorProfile,
  },
  {
    path: '*',
    Component: NotFound,
  },
]);

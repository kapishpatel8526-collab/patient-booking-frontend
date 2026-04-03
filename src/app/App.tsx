import { RouterProvider } from 'react-router';
import { router } from './routes';
import { AuthProvider } from './context/AuthContext';
import { AppointmentProvider } from './context/AppointmentContext';
import { Toaster } from './components/ui/sonner';

export default function App() {
  return (
    <AuthProvider>
      <AppointmentProvider>
        <RouterProvider router={router} />
        <Toaster />
      </AppointmentProvider>
    </AuthProvider>
  );
}

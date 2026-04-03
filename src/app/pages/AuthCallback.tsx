import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services';
import { toast } from 'sonner';

export default function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { refreshUser } = useAuth();

  useEffect(() => {
    const handleCallback = async () => {
      const token = searchParams.get('token');
      const error = searchParams.get('error');

      if (error) {
        toast.error('Authentication failed. Please try again.');
        navigate('/login');
        return;
      }

      if (token) {
        try {
          // Store the token
          authService.setToken(token);

          // Fetch user profile
          const response = await authService.getProfile();
          
          if (response.success && response.user) {
            const userData = {
              id: response.user._id || response.user.id || '',
              ...response.user,
            };
            authService.setStoredUser(userData);
            
            // Refresh auth context
            await refreshUser();

            toast.success('Successfully logged in with Google!');

            // Redirect based on role
            if (userData.role === 'patient') {
              navigate('/patient/dashboard');
            } else if (userData.role === 'doctor') {
              // Check if doctor profile is incomplete
              const needsCompletion = !userData.specialization || !userData.qualification || !userData.registrationNumber;
              if (needsCompletion) {
                toast.info('Please complete your doctor profile with medical credentials.');
                navigate('/doctor/profile');
              } else {
                navigate('/doctor/dashboard');
              }
            } else {
              navigate('/');
            }
          } else {
            throw new Error('Failed to get user profile');
          }
        } catch (error) {
          console.error('Auth callback error:', error);
          toast.error('Authentication failed. Please try again.');
          authService.logout();
          navigate('/login');
        }
      } else {
        toast.error('No authentication token received.');
        navigate('/login');
      }
    };

    handleCallback();
  }, [searchParams, navigate, refreshUser]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">Completing authentication...</p>
      </div>
    </div>
  );
}

import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router';
import DashboardLayout from '../../components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { useAuth } from '../../context/AuthContext';
import { useAppointments } from '../../context/AppointmentContext';
import {
  Calendar,
  Users,
  FileText,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  IndianRupee,
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, Legend } from 'recharts';

export default function DoctorDashboard() {
  const { user, loading } = useAuth();
  const { appointments: allAppointments, getAppointmentsByDoctor, fetchAppointments } = useAppointments();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== 'doctor') {
      navigate('/login');
    } else {
      // Fetch appointments when user is authenticated
      fetchAppointments();
    }
  }, [user, loading, navigate]);

  if (loading || !user) return null;

  console.log('👨‍⚕️ Doctor User Object:', { id: user.id, _id: user._id, role: user.role });
  const appointments = user?.id ? getAppointmentsByDoctor(user.id) : [];
  const totalAppointments = appointments.length;
  const pendingAppointments = appointments.filter(a => a.status === 'pending').length;
  const approvedAppointments = appointments.filter(a => a.status === 'approved').length;
  const completedAppointments = appointments.filter(a => a.status === 'completed').length;
  
  const totalRevenue = appointments
    .filter(a => a.paymentStatus === 'paid')
    .reduce((sum, a) => sum + a.amount, 0);

  const uniquePatients = new Set(appointments.map(a => a.patientId)).size;

  // Monthly data
  const monthlyData = [
    { month: 'Jan', appointments: 8, revenue: 4000 },
    { month: 'Feb', appointments: 12, revenue: 6000 },
    { month: 'Mar', appointments: totalAppointments, revenue: totalRevenue },
  ];

  // Weekly appointments
  const weeklyData = [
    { day: 'Mon', appointments: 3 },
    { day: 'Tue', appointments: 5 },
    { day: 'Wed', appointments: 4 },
    { day: 'Thu', appointments: 6 },
    { day: 'Fri', appointments: 5 },
    { day: 'Sat', appointments: 2 },
    { day: 'Sun', appointments: 1 },
  ];

  const recentAppointments = appointments
    .filter(a => a.status === 'pending' || a.status === 'approved')
    .slice(0, 5);

  return (
    <DashboardLayout title="Dashboard">
      <div className="space-y-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Appointments</p>
                  <p className="text-3xl font-bold mt-1">{totalAppointments}</p>
                </div>
                <div className="bg-blue-100 rounded-full p-3">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Patients</p>
                  <p className="text-3xl font-bold mt-1">{uniquePatients}</p>
                </div>
                <div className="bg-purple-100 rounded-full p-3">
                  <Users className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Approval</p>
                  <p className="text-3xl font-bold mt-1">{pendingAppointments}</p>
                </div>
                <div className="bg-orange-100 rounded-full p-3">
                  <AlertCircle className="h-6 w-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Revenue</p>
                  <p className="text-3xl font-bold mt-1">₹{totalRevenue}</p>
                </div>
                <div className="bg-green-100 rounded-full p-3">
                  <IndianRupee className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Charts */}
        <div className="grid lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Monthly Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={monthlyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line yAxisId="left" type="monotone" dataKey="appointments" stroke="#3b82f6" name="Appointments" />
                  <Line yAxisId="right" type="monotone" dataKey="revenue" stroke="#10b981" name="Revenue (₹)" />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Weekly Appointments</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="appointments" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </div>

        {/* Recent Appointments */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Appointment Requests</CardTitle>
            <Button variant="outline" size="sm" asChild>
              <Link to="/doctor/appointments">View All</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {recentAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No pending appointment requests</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="font-semibold">{appointment.patientName}</p>
                        <Badge
                          variant={appointment.status === 'approved' ? 'secondary' : 'outline'}
                        >
                          {appointment.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600">{appointment.reason}</p>
                      <div className="flex flex-wrap gap-4 mt-2 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          Requested: {new Date(appointment.createdAt).toLocaleDateString()}
                        </span>
                        <span className="flex items-center gap-1">
                          <IndianRupee className="h-4 w-4" />
                          ₹{appointment.amount}
                        </span>
                      </div>
                    </div>
                    <div>
                      {appointment.status === 'pending' && (
                        <Button variant="outline" size="sm" asChild>
                          <Link to="/doctor/appointments">Review</Link>
                        </Button>
                      )}
                      {appointment.status === 'approved' && appointment.appointmentDate && (
                        <div className="text-sm">
                          <p className="font-semibold text-blue-600">
                            {appointment.appointmentDate}
                          </p>
                          <p className="text-gray-600">{appointment.appointmentTime}</p>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Button className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/doctor/appointments">
                  <Calendar className="h-6 w-6" />
                  <span>Manage Appointments</span>
                  {pendingAppointments > 0 && (
                    <Badge variant="destructive" className="mt-1">
                      {pendingAppointments} pending
                    </Badge>
                  )}
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/doctor/patients">
                  <Users className="h-6 w-6" />
                  <span>View Patients</span>
                </Link>
              </Button>
              <Button variant="outline" className="h-auto py-4 flex-col gap-2" asChild>
                <Link to="/doctor/profile">
                  <FileText className="h-6 w-6" />
                  <span>Update Profile</span>
                </Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import DashboardLayout from '../../components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { useAuth } from '../../context/AuthContext';
import { useAppointments } from '../../context/AppointmentContext';
import { generateAppointmentPDF, generatePrescriptionPDF } from '../../utils/pdfGenerator';
import { formatDateWithMonth, formatCurrencyWhole } from '../../utils/formatters';
import { Calendar, Clock, FileText, Download, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function AppointmentHistory() {
  const { user, loading } = useAuth();
  const { appointments: allAppointments, getAppointmentsByPatient, fetchAppointments } = useAppointments();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<any[]>([]);

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== 'patient') {
      navigate('/login');
      return;
    }
    // Fetch latest appointments from API
    fetchAppointments();
  }, [user, loading, navigate]);

  // Update local appointments when context appointments change
  useEffect(() => {
    if (user?.id) {
      const patientAppointments = getAppointmentsByPatient(user.id);
      setAppointments(patientAppointments);
    }
  }, [allAppointments, user]);

  const handleDownloadAppointment = (appointment: any) => {
    generateAppointmentPDF(appointment);
    toast.success('Appointment PDF downloaded');
  };

  const handleDownloadPrescription = (appointment: any) => {
    if (appointment.prescription) {
      generatePrescriptionPDF(appointment);
      toast.success('Prescription PDF downloaded');
    } else {
      toast.error('No prescription available');
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'approved':
        return <CheckCircle className="h-5 w-5 text-blue-600" />;
      case 'rejected':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <AlertCircle className="h-5 w-5 text-orange-600" />;
    }
  };

  const getStatusVariant = (status: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (status) {
      case 'completed':
        return 'default';
      case 'approved':
        return 'secondary';
      case 'rejected':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  const upcomingAppointments = appointments.filter(a => a.status === 'approved');
  const completedAppointments = appointments.filter(a => a.status === 'completed');
  const pendingAppointments = appointments.filter(a => a.status === 'pending');

  const AppointmentCard = ({ appointment }: { appointment: any }) => (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Debug info - remove after testing */}
          {process.env.NODE_ENV === 'development' && (
            <div className="text-xs bg-gray-100 p-2 rounded">
              <p>Has prescription: {appointment.prescription ? 'YES' : 'NO'}</p>
              <p>Status: {appointment.status}</p>
              {appointment.prescription && (
                <p>Diagnosis: {appointment.prescription.diagnosis?.substring(0, 30)}...</p>
              )}
            </div>
          )}
          
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                {getStatusIcon(appointment.status)}
                <h3 className="font-semibold text-lg">{appointment.doctorName}</h3>
              </div>
              <Badge variant={getStatusVariant(appointment.status)} className="mb-3">
                {appointment.status.toUpperCase()}
              </Badge>
              <p className="text-sm text-gray-600 mb-3">{appointment.reason}</p>
              
              {appointment.preferredDate && !appointment.appointmentDate && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 mb-3 text-sm">
                  <p className="text-blue-900">
                    <strong>📅 Preferred Date:</strong> {new Date(appointment.preferredDate).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              )}
              
              <div className="grid sm:grid-cols-2 gap-2 text-sm">
                {appointment.appointmentDate ? (
                  <>
                    <div className="flex items-center gap-2 text-gray-600">
                      <Calendar className="h-4 w-4" />
                      <span>{formatDateWithMonth(appointment.appointmentDate)}</span>
                    </div>
                    {appointment.appointmentTime && (
                      <div className="flex items-center gap-2 text-gray-600">
                        <Clock className="h-4 w-4" />
                        <span>{appointment.appointmentTime}</span>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="col-span-2 text-sm text-orange-600">
                    ⏳ Waiting for doctor to confirm date and time
                  </div>
                )}
              </div>

              <div className="mt-3 text-sm">
                <p className="text-gray-600">
                  <strong>Appointment No:</strong> {appointment.appointmentNumber}
                </p>
                <p className="text-gray-600">
                  <strong>Payment:</strong> {formatCurrencyWhole(appointment.amount)} - <span className="capitalize">{appointment.paymentStatus}</span>
                </p>
              </div>
            </div>
          </div>

          {appointment.prescription && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm">
              <p className="font-semibold text-blue-900 mb-2">Prescription Available</p>
              <p className="text-blue-800"><strong>Diagnosis:</strong> {appointment.prescription.diagnosis}</p>
              <p className="text-blue-800"><strong>Medicines:</strong> {appointment.prescription.medicines.length} prescribed</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            {(appointment.status === 'approved' || appointment.status === 'completed') && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownloadAppointment(appointment)}
              >
                <Download className="h-4 w-4 mr-1" />
                Appointment PDF
              </Button>
            )}
            
            {appointment.prescription && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleDownloadPrescription(appointment)}
              >
                <FileText className="h-4 w-4 mr-1" />
                Prescription PDF
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );

  if (!user) return null;

  return (
    <DashboardLayout title="My Appointments">
      <Tabs defaultValue="all" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 h-auto">
          <TabsTrigger value="all">All ({allAppointments.length})</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming ({upcomingAppointments.length})</TabsTrigger>
          <TabsTrigger value="pending">Pending ({pendingAppointments.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedAppointments.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {allAppointments.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600 mb-4">No appointments found</p>
                <Button onClick={() => navigate('/patient/book-appointment')}>
                  Book Your First Appointment
                </Button>
              </CardContent>
            </Card>
          ) : (
            allAppointments.map(appointment => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-4">
          {upcomingAppointments.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No upcoming appointments</p>
              </CardContent>
            </Card>
          ) : (
            upcomingAppointments.map(appointment => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          )}
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          {pendingAppointments.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <AlertCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No pending appointments</p>
              </CardContent>
            </Card>
          ) : (
            pendingAppointments.map(appointment => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedAppointments.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <CheckCircle className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No completed appointments</p>
              </CardContent>
            </Card>
          ) : (
            completedAppointments.map(appointment => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          )}
        </TabsContent>
      </Tabs>
    </DashboardLayout>
  );
}

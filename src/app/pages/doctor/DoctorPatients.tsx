import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import DashboardLayout from '../../components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Input } from '../../components/ui/input';
import { Badge } from '../../components/ui/badge';
import { useAuth } from '../../context/AuthContext';
import { useAppointments } from '../../context/AppointmentContext';
import { Users, Search, Calendar, FileText, Phone, Mail } from 'lucide-react';

export default function DoctorPatients() {
  const { user, loading } = useAuth();
  const { appointments: allAppointments, getAppointmentsByDoctor, fetchAppointments } = useAppointments();
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [patients, setPatients] = useState<any[]>([]);

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== 'doctor') {
      navigate('/login');
      return;
    }
    // Fetch latest appointments from API
    fetchAppointments();
  }, [user, loading, navigate]);

  // Update patients list when appointments change
  useEffect(() => {
    if (!user?.id) return;

    const appointments = getAppointmentsByDoctor(user.id);
    
    // Group appointments by patient
    const patientMap = new Map();
    appointments.forEach(appointment => {
      if (!patientMap.has(appointment.patientId)) {
        patientMap.set(appointment.patientId, {
          id: appointment.patientId,
          name: appointment.patientName,
          email: appointment.patientEmail,
          phone: appointment.patientPhone,
          appointments: [],
        });
      }
      patientMap.get(appointment.patientId).appointments.push(appointment);
    });

    const patientsList = Array.from(patientMap.values()).map(patient => ({
      ...patient,
      totalAppointments: patient.appointments.length,
      completedAppointments: patient.appointments.filter((a: any) => a.status === 'completed').length,
      lastVisit: patient.appointments
        .filter((a: any) => a.status === 'completed')
        .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0],
      nextAppointment: patient.appointments
        .filter((a: any) => a.status === 'approved')
        .sort((a: any, b: any) => new Date(a.appointmentDate).getTime() - new Date(b.appointmentDate).getTime())[0],
    }));

    setPatients(patientsList);
  }, [allAppointments, user]);

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone.includes(searchTerm)
  );

  if (!user) return null;

  return (
    <DashboardLayout title="My Patients">
      <div className="space-y-6">
        {/* Stats */}
        <div className="grid sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Patients</p>
                  <p className="text-3xl font-bold mt-1">{patients.length}</p>
                </div>
                <div className="bg-blue-100 rounded-full p-3">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Patients</p>
                  <p className="text-3xl font-bold mt-1">
                    {patients.filter(p => p.nextAppointment).length}
                  </p>
                </div>
                <div className="bg-green-100 rounded-full p-3">
                  <Calendar className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Consultations</p>
                  <p className="text-3xl font-bold mt-1">
                    {patients.reduce((sum, p) => sum + p.completedAppointments, 0)}
                  </p>
                </div>
                <div className="bg-purple-100 rounded-full p-3">
                  <FileText className="h-6 w-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search */}
        <Card>
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search patients by name, email, or phone..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Patients List */}
        {filteredPatients.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center py-12">
              <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600">
                {searchTerm ? 'No patients found matching your search' : 'No patients yet'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {filteredPatients.map(patient => (
              <Card key={patient.id}>
                <CardContent className="pt-6">
                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold mb-2">{patient.name}</h3>
                        
                        <div className="space-y-1 text-sm text-gray-600">
                          <div className="flex items-center gap-2">
                            <Mail className="h-4 w-4" />
                            <span>{patient.email}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Phone className="h-4 w-4" />
                            <span>{patient.phone}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Badge variant="secondary">
                          {patient.totalAppointments} Total
                        </Badge>
                        <Badge variant="default">
                          {patient.completedAppointments} Completed
                        </Badge>
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      {patient.lastVisit && (
                        <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                          <p className="text-xs text-green-700 font-semibold mb-1">Last Visit</p>
                          <p className="text-sm text-green-900">
                            {new Date(patient.lastVisit.appointmentDate).toLocaleDateString()}
                          </p>
                          <p className="text-xs text-green-700 mt-1">
                            {patient.lastVisit.prescription?.diagnosis || patient.lastVisit.reason}
                          </p>
                        </div>
                      )}

                      {patient.nextAppointment && (
                        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                          <p className="text-xs text-blue-700 font-semibold mb-1">Next Appointment</p>
                          <p className="text-sm text-blue-900">
                            {patient.nextAppointment.appointmentDate} at {patient.nextAppointment.appointmentTime}
                          </p>
                          <p className="text-xs text-blue-700 mt-1">
                            {patient.nextAppointment.reason}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Appointment History */}
                    <div className="border-t pt-4">
                      <p className="text-sm font-semibold mb-2">Appointment History</p>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {patient.appointments
                          .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                          .slice(0, 5)
                          .map((appointment: any) => (
                            <div
                              key={appointment.id}
                              className="flex items-center justify-between text-sm py-2 px-3 bg-gray-50 rounded"
                            >
                              <div className="flex-1">
                                <p className="font-medium">{appointment.reason}</p>
                                <p className="text-xs text-gray-600">
                                  {appointment.appointmentDate || new Date(appointment.createdAt).toLocaleDateString()}
                                </p>
                              </div>
                              <Badge
                                variant={
                                  appointment.status === 'completed'
                                    ? 'default'
                                    : appointment.status === 'approved'
                                    ? 'secondary'
                                    : 'outline'
                                }
                                className="text-xs"
                              >
                                {appointment.status}
                              </Badge>
                            </div>
                          ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

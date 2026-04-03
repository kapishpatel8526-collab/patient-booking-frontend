import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router';
import DashboardLayout from '../../components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Badge } from '../../components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../components/ui/dialog';
import { useAuth } from '../../context/AuthContext';
import { useAppointments, Appointment } from '../../context/AppointmentContext';
import { generateAppointmentPDF, generatePrescriptionPDF } from '../../utils/pdfGenerator';
import { formatDateWithMonth } from '../../utils/formatters';
import { Calendar, Clock, Check, X, FileText, Download, Plus, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DoctorAppointments() {
  const { user, loading } = useAuth();
  const { appointments: allAppointments, getAppointmentsByDoctor, updateAppointmentStatus, addPrescription, fetchAppointments } = useAppointments();
  const navigate = useNavigate();
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [showApproveDialog, setShowApproveDialog] = useState(false);
  const [showPrescriptionDialog, setShowPrescriptionDialog] = useState(false);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [prescription, setPrescription] = useState({
    diagnosis: '',
    notes: '',
    medicines: [{ name: '', dosage: '', duration: '', instructions: '' }],
  });

  useEffect(() => {
    if (loading) return;
    if (!user || user.role !== 'doctor') {
      navigate('/login');
      return;
    }
    // Fetch latest appointments from API
    fetchAppointments();
  }, [user, loading, navigate]);

  // Update local appointments when context appointments change
  useEffect(() => {
    if (user?.id) {
      const doctorAppointments = getAppointmentsByDoctor(user.id);
      setAppointments(doctorAppointments);
    }
  }, [allAppointments, user]);

  const handleApprove = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setAppointmentDate('');
    setAppointmentTime('');
    setShowApproveDialog(true);
  };

  const confirmApprove = () => {
    if (!selectedAppointment) return;
    if (!appointmentDate || !appointmentTime) {
      toast.error('Please select date and time');
      return;
    }

    updateAppointmentStatus(selectedAppointment.id, 'approved', appointmentDate, appointmentTime);
    toast.success('Appointment approved successfully!');
    setShowApproveDialog(false);
  };

  const handleReject = (appointmentId: string) => {
    updateAppointmentStatus(appointmentId, 'rejected');
    toast.success('Appointment rejected');
  };

  const handleAddPrescription = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setPrescription({
      diagnosis: '',
      notes: '',
      medicines: [{ name: '', dosage: '', duration: '', instructions: '' }],
    });
    setShowPrescriptionDialog(true);
  };

  const addMedicine = () => {
    setPrescription({
      ...prescription,
      medicines: [...prescription.medicines, { name: '', dosage: '', duration: '', instructions: '' }],
    });
  };

  const removeMedicine = (index: number) => {
    const newMedicines = prescription.medicines.filter((_, i) => i !== index);
    setPrescription({ ...prescription, medicines: newMedicines });
  };

  const updateMedicine = (index: number, field: string, value: string) => {
    const newMedicines = [...prescription.medicines];
    newMedicines[index] = { ...newMedicines[index], [field]: value };
    setPrescription({ ...prescription, medicines: newMedicines });
  };

  const savePrescription = () => {
    if (!selectedAppointment) return;
    if (!prescription.diagnosis.trim()) {
      toast.error('Please enter diagnosis');
      return;
    }
    if (prescription.medicines.some(m => !m.name.trim())) {
      toast.error('Please fill in all medicine details');
      return;
    }

    const prescriptionData = {
      ...prescription,
      createdAt: new Date().toISOString(),
    };

    addPrescription(selectedAppointment.id, prescriptionData);
    toast.success('Prescription added successfully!');
    setShowPrescriptionDialog(false);
  };

  const pendingAppointments = appointments.filter(a => a.status === 'pending');
  const approvedAppointments = appointments.filter(a => a.status === 'approved');
  const completedAppointments = appointments.filter(a => a.status === 'completed');

  const AppointmentCard = ({ appointment }: { appointment: Appointment }) => (
    <Card>
      <CardContent className="pt-6">
        <div className="space-y-4">
          {/* Debug info - remove after testing */}
          {process.env.NODE_ENV === 'development' && (
            <div className="text-xs bg-gray-100 p-2 rounded mb-2">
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
                <h3 className="font-semibold text-lg">{appointment.patientName}</h3>
                <Badge
                  variant={
                    appointment.status === 'completed'
                      ? 'default'
                      : appointment.status === 'approved'
                      ? 'secondary'
                      : 'outline'
                  }
                >
                  {appointment.status.toUpperCase()}
                </Badge>
              </div>
              
              <div className="space-y-1 text-sm text-gray-600">
                <p><strong>Reason:</strong> {appointment.reason}</p>
                <p><strong>Phone:</strong> {appointment.patientPhone}</p>
                <p><strong>Email:</strong> {appointment.patientEmail}</p>
                <p><strong>Appointment No:</strong> {appointment.appointmentNumber}</p>
              </div>

              {appointment.preferredDate && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 mt-2 text-sm">
                  <p className="text-blue-900">
                    <strong>📅 Patient's Preferred Date:</strong> {new Date(appointment.preferredDate).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
              )}

              {appointment.appointmentDate && (
                <div className="flex flex-wrap gap-4 mt-3 text-sm">
                  <div className="flex items-center gap-1 text-gray-600">
                    <Calendar className="h-4 w-4" />
                    <span>{formatDateWithMonth(appointment.appointmentDate)}</span>
                  </div>
                  {appointment.appointmentTime && (
                    <div className="flex items-center gap-1 text-gray-600">
                      <Clock className="h-4 w-4" />
                      <span>{appointment.appointmentTime}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {appointment.prescription && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm">
              <p className="font-semibold text-green-900 mb-1">✓ Prescription Added</p>
              <p className="text-green-800">{appointment.prescription.diagnosis}</p>
            </div>
          )}

          <div className="flex flex-wrap gap-2 pt-2">
            {appointment.status === 'pending' && (
              <>
                <Button
                  variant="default"
                  size="sm"
                  onClick={() => handleApprove(appointment)}
                >
                  <Check className="h-4 w-4 mr-1" />
                  Approve
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleReject(appointment.id)}
                >
                  <X className="h-4 w-4 mr-1" />
                  Reject
                </Button>
              </>
            )}
            
            {appointment.status === 'approved' && !appointment.prescription && (
              <Button
                variant="default"
                size="sm"
                onClick={() => handleAddPrescription(appointment)}
              >
                <FileText className="h-4 w-4 mr-1" />
                Add Prescription
              </Button>
            )}

            {(appointment.status === 'approved' || appointment.status === 'completed') && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => generateAppointmentPDF(appointment)}
              >
                <Download className="h-4 w-4 mr-1" />
                Download PDF
              </Button>
            )}

            {appointment.prescription && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => generatePrescriptionPDF(appointment)}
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
    <DashboardLayout title="Manage Appointments">
      <Tabs defaultValue="pending" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 h-auto">
          <TabsTrigger value="pending">
            Pending ({pendingAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="approved">
            Approved ({approvedAppointments.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedAppointments.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="pending" className="space-y-4">
          {pendingAppointments.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No pending appointments</p>
              </CardContent>
            </Card>
          ) : (
            pendingAppointments.map(appointment => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          )}
        </TabsContent>

        <TabsContent value="approved" className="space-y-4">
          {approvedAppointments.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No approved appointments</p>
              </CardContent>
            </Card>
          ) : (
            approvedAppointments.map(appointment => (
              <AppointmentCard key={appointment.id} appointment={appointment} />
            ))
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedAppointments.length === 0 ? (
            <Card>
              <CardContent className="pt-6 text-center py-12">
                <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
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

      {/* Approve Dialog */}
      <Dialog open={showApproveDialog} onOpenChange={setShowApproveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Approve Appointment</DialogTitle>
            <DialogDescription>
              Set the appointment date and time for {selectedAppointment?.patientName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="date">Appointment Date</Label>
              <Input
                id="date"
                type="date"
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="time">Appointment Time</Label>
              <Input
                id="time"
                type="time"
                value={appointmentTime}
                onChange={(e) => setAppointmentTime(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={confirmApprove} className="flex-1">
                Confirm Approval
              </Button>
              <Button variant="outline" onClick={() => setShowApproveDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Prescription Dialog */}
      <Dialog open={showPrescriptionDialog} onOpenChange={setShowPrescriptionDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add Prescription</DialogTitle>
            <DialogDescription>
              Create prescription for {selectedAppointment?.patientName}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="diagnosis">Diagnosis</Label>
              <Textarea
                id="diagnosis"
                placeholder="Enter diagnosis..."
                rows={3}
                value={prescription.diagnosis}
                onChange={(e) => setPrescription({ ...prescription, diagnosis: e.target.value })}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Medicines</Label>
                <Button type="button" variant="outline" size="sm" onClick={addMedicine}>
                  <Plus className="h-4 w-4 mr-1" />
                  Add Medicine
                </Button>
              </div>

              {prescription.medicines.map((medicine, index) => (
                <Card key={index}>
                  <CardContent className="pt-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <Label className="text-sm">Medicine {index + 1}</Label>
                      {prescription.medicines.length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeMedicine(index)}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      )}
                    </div>
                    <Input
                      placeholder="Medicine name"
                      value={medicine.name}
                      onChange={(e) => updateMedicine(index, 'name', e.target.value)}
                    />
                    <div className="grid sm:grid-cols-2 gap-2">
                      <Input
                        placeholder="Dosage (e.g., 500mg)"
                        value={medicine.dosage}
                        onChange={(e) => updateMedicine(index, 'dosage', e.target.value)}
                      />
                      <Input
                        placeholder="Duration (e.g., 7 days)"
                        value={medicine.duration}
                        onChange={(e) => updateMedicine(index, 'duration', e.target.value)}
                      />
                    </div>
                    <Input
                      placeholder="Instructions (e.g., Take after meals)"
                      value={medicine.instructions}
                      onChange={(e) => updateMedicine(index, 'instructions', e.target.value)}
                    />
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="space-y-2">
              <Label htmlFor="notes">Additional Notes</Label>
              <Textarea
                id="notes"
                placeholder="Any additional instructions or notes..."
                rows={3}
                value={prescription.notes}
                onChange={(e) => setPrescription({ ...prescription, notes: e.target.value })}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={savePrescription} className="flex-1">
                Save Prescription
              </Button>
              <Button variant="outline" onClick={() => setShowPrescriptionDialog(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

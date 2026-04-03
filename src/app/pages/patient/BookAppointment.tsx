import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import DashboardLayout from '../../components/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../../components/ui/card';
import { Button } from '../../components/ui/button';
import { Input } from '../../components/ui/input';
import { Label } from '../../components/ui/label';
import { Textarea } from '../../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '../../components/ui/dialog';
import { useAuth } from '../../context/AuthContext';
import { useAppointments } from '../../context/AppointmentContext';
import * as doctorsService from '../../services/doctors.service';
import { formatCurrencyWhole } from '../../utils/formatters';
import { toast } from 'sonner';
import { QRCodeSVG } from 'qrcode.react';
import { CheckCircle, Calendar, CreditCard, Loader2 } from 'lucide-react';

export default function BookAppointment() {
  const { user, loading: authLoading } = useAuth();
  const { createAppointment, getPaymentQRCode, updatePaymentStatus } = useAppointments();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState<any[]>([]);
  const [loadingDoctors, setLoadingDoctors] = useState(true);
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [reason, setReason] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [paymentQR, setPaymentQR] = useState<string>('');
  const [currentAppointmentId, setCurrentAppointmentId] = useState<string>('');
  const [appointmentNumber, setAppointmentNumber] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user || user.role !== 'patient') {
      navigate('/login');
      return;
    }
    fetchDoctors();
  }, [user, authLoading, navigate]);

  const fetchDoctors = async () => {
    try {
      setLoadingDoctors(true);
      const response = await doctorsService.getDoctors({ limit: 100 });
      if (response.success && response.data?.doctors) {
        setDoctors(response.data.doctors);
      }
    } catch (error) {
      console.error('Error fetching doctors:', error);
      toast.error('Failed to load doctors. Please try again.');
    } finally {
      setLoadingDoctors(false);
    }
  };

  const handleDoctorSelect = (doctorId: string) => {
    const doctor = doctors.find(d => d._id === doctorId);
    setSelectedDoctor(doctor);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedDoctor) {
      toast.error('Please select a doctor');
      return;
    }
    if (!reason.trim()) {
      toast.error('Please provide a reason for appointment');
      return;
    }
    if (reason.trim().length < 5) {
      toast.error('Reason must be at least 5 characters');
      return;
    }
    if (reason.trim().length > 500) {
      toast.error('Reason cannot exceed 500 characters');
      return;
    }

    try {
      setLoading(true);
      
      // Create appointment with preferredDate if provided
      const appointmentData: any = {
        doctorId: selectedDoctor._id,
        reason: reason,
      };

      if (preferredDate) {
        appointmentData.preferredDate = new Date(preferredDate).toISOString();
      }

      // Create appointment
      const response = await createAppointment(appointmentData);

      if (response.success && response.appointment) {
        setCurrentAppointmentId(response.appointment._id);
        setAppointmentNumber(response.appointment.appointmentNumber);
        
        // Get payment QR code
        const qrResponse = await getPaymentQRCode(response.appointment._id);
        if (qrResponse.success && qrResponse.qrCodeDataURL) {
          setPaymentQR(qrResponse.qrCodeDataURL);
          setShowPayment(true);
        }
      } else {
        toast.error(response.message || 'Failed to create appointment');
      }
    } catch (error: any) {
      console.error('Error creating appointment:', error);
      toast.error(error?.message || 'Failed to create appointment. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = async () => {
    if (!currentAppointmentId) return;
    
    try {
      setLoading(true);
      // Generate a mock transaction ID
      const transactionId = `TXN${Date.now()}`;
      
      const success = await updatePaymentStatus(currentAppointmentId, transactionId);
      
      if (success) {
        setShowPayment(false);
        setShowSuccess(true);
        toast.success('Payment successful! Appointment booked.');
      } else {
        toast.error('Failed to update payment status. Please try again.');
      }
    } catch (error) {
      console.error('Error updating payment:', error);
      toast.error('Payment update failed. Please contact support.');
    } finally {
      setLoading(false);
    }
  };

  const handleSuccessClose = () => {
    setShowSuccess(false);
    navigate('/patient/appointments');
  };

  if (!user) return null;

  return (
    <DashboardLayout title="Book Appointment">
      <Card className="max-w-2xl">
        <CardHeader>
          <CardTitle>Book New Appointment</CardTitle>
          <CardDescription>
            Fill in the details to book an appointment with a doctor
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="doctor">Select Doctor</Label>
              {loadingDoctors ? (
                <div className="flex items-center justify-center py-4">
                  <Loader2 className="h-6 w-6 animate-spin text-gray-400" />
                  <span className="ml-2 text-gray-600">Loading doctors...</span>
                </div>
              ) : (
                <Select onValueChange={handleDoctorSelect}>
                  <SelectTrigger id="doctor">
                    <SelectValue placeholder="Choose a doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.map((doctor) => (
                      <SelectItem key={doctor._id} value={doctor._id}>
                        {doctor.name} - {doctor.specialization} ({doctor.experience} years exp.)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {selectedDoctor && (
              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="pt-4">
                  <div className="space-y-2 text-sm">
                    <p><strong>Doctor:</strong> {selectedDoctor.name}</p>
                    <p><strong>Specialization:</strong> {selectedDoctor.specialization}</p>
                    <p><strong>Experience:</strong> {selectedDoctor.experience} years</p>
                    <p><strong>Qualification:</strong> {selectedDoctor.qualification}</p>
                    <p><strong>Consultation Fee:</strong> {formatCurrencyWhole(selectedDoctor.consultationFee || 500)}</p>
                    <p><strong>Rating:</strong> {selectedDoctor.rating ? `${selectedDoctor.rating} ⭐` : 'New Doctor'}</p>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="space-y-2">
              <Label htmlFor="patientName">Patient Name</Label>
              <Input
                id="patientName"
                value={user.name}
                disabled
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={user.email}
                  disabled
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={user.phone || ''}
                  disabled
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="preferredDate">Preferred Appointment Date (Optional)</Label>
              <Input
                id="preferredDate"
                type="date"
                value={preferredDate}
                onChange={(e) => setPreferredDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
              />
              <p className="text-sm text-gray-500">Select your preferred date for the appointment. Doctor will confirm the exact date and time after approval.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="reason">Reason for Appointment</Label>
              <Textarea
                id="reason"
                placeholder="Describe your symptoms or reason for consultation..."
                rows={4}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm">
              <p className="font-semibold text-yellow-900 mb-1">Note:</p>
              <p className="text-yellow-800">
                After payment, your appointment will be sent to the doctor for approval. 
                Once approved, you will receive the appointment date and time.
              </p>
            </div>

            <Button type="submit" className="w-full" size="lg" disabled={loading || loadingDoctors}>
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Creating Appointment...
                </>
              ) : (
                <>
                  <CreditCard className="mr-2 h-5 w-5" />
                  Proceed to Payment
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Payment Dialog */}
      <Dialog open={showPayment} onOpenChange={setShowPayment}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Complete Payment</DialogTitle>
            <DialogDescription>
              Scan the QR code below to pay {formatCurrencyWhole(selectedDoctor?.consultationFee || 500)} using UPI
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            {selectedDoctor && (
              <>
                <div className="bg-gray-50 p-4 rounded-lg text-sm space-y-1">
                  <p><strong>Doctor:</strong> {selectedDoctor.name}</p>
                  <p><strong>Amount:</strong> {formatCurrencyWhole(selectedDoctor.consultationFee || 500)}</p>
                  <p><strong>UPI ID:</strong> {selectedDoctor.upiId}</p>
                  <p><strong>Appointment Number:</strong> {appointmentNumber}</p>
                </div>

                <div className="flex justify-center py-4">
                  {paymentQR ? (
                    <div className="bg-white p-4 rounded-lg shadow-md">
                      <img src={paymentQR} alt="Payment QR Code" className="w-52 h-52" />
                    </div>
                  ) : (
                    <div className="bg-white p-4 rounded-lg shadow-md">
                      <QRCodeSVG
                        value={`upi://pay?pa=${selectedDoctor.upiId}&pn=${selectedDoctor.name}&am=${selectedDoctor.consultationFee || 500}&cu=INR&tn=Appointment-${appointmentNumber}`}
                        size={200}
                        level="H"
                      />
                    </div>
                  )}
                </div>

                <div className="text-center text-sm text-gray-600">
                  <p>Scan with any UPI app (Google Pay, PhonePe, Paytm, etc.)</p>
                </div>

                <Button onClick={handlePayment} className="w-full" size="lg" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    'I Have Completed the Payment'
                  )}
                </Button>

                <Button
                  variant="outline"
                  onClick={() => setShowPayment(false)}
                  className="w-full"
                  disabled={loading}
                >
                  Cancel
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Success Dialog */}
      <Dialog open={showSuccess} onOpenChange={setShowSuccess}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="flex justify-center mb-4">
              <div className="bg-green-100 rounded-full p-3">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
            </div>
            <DialogTitle className="text-center text-2xl">Appointment Booked!</DialogTitle>
            <DialogDescription className="text-center">
              Your appointment has been successfully booked
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <p className="text-sm text-gray-600 mb-1">Your Appointment Number</p>
              <p className="text-2xl font-bold text-blue-600">{appointmentNumber}</p>
            </div>
            {preferredDate && (
              <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                <p className="text-sm text-gray-600 mb-1">📅 Preferred Appointment Date</p>
                <p className="text-lg font-semibold text-yellow-800">
                  {new Date(preferredDate).toLocaleDateString('en-IN', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
                <p className="text-xs text-yellow-700 mt-2">Doctor will confirm the exact date and time</p>
              </div>
            )}
            <div className="text-sm text-gray-600 space-y-2">
              <p>✓ Payment of {formatCurrencyWhole(selectedDoctor?.consultationFee || 500)} received</p>
              <p>✓ Appointment sent to doctor for approval</p>
              <p>✓ You will be notified once the doctor confirms</p>
            </div>

            <Button onClick={handleSuccessClose} className="w-full" size="lg">
              View My Appointments
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </DashboardLayout>
  );
}

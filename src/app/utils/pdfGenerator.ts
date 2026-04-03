import jsPDF from 'jspdf';
import { Appointment } from '../context/AppointmentContext';
import { formatDateWithMonth, formatCurrencyWhole } from './formatters';

export function generateAppointmentPDF(appointment: Appointment) {
  const doc = new jsPDF();
  
  // Header
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.text('SehatSaathi', 20, 20);
  doc.setFontSize(10);
  doc.text('Aapki sehat ka digital saathi', 20, 28);
  
  // Appointment Details
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(18);
  doc.text('Appointment Confirmation', 20, 55);
  
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('Appointment Number:', 20, 70);
  doc.setFont(undefined, 'normal');
  doc.text(appointment.appointmentNumber, 80, 70);
  
  // Patient Details
  doc.setFont(undefined, 'bold');
  doc.text('Patient Details:', 20, 85);
  doc.setFont(undefined, 'normal');
  doc.text(`Name: ${appointment.patientName}`, 25, 95);
  doc.text(`Email: ${appointment.patientEmail}`, 25, 102);
  doc.text(`Phone: ${appointment.patientPhone}`, 25, 109);
  
  // Doctor Details
  doc.setFont(undefined, 'bold');
  doc.text('Doctor Details:', 20, 124);
  doc.setFont(undefined, 'normal');
  doc.text(`Name: ${appointment.doctorName}`, 25, 134);
  
  // Appointment Information
  doc.setFont(undefined, 'bold');
  doc.text('Appointment Information:', 20, 149);
  doc.setFont(undefined, 'normal');
  doc.text(`Date: ${formatDateWithMonth(appointment.appointmentDate)}`, 25, 159);
  doc.text(`Time: ${appointment.appointmentTime || 'To be scheduled'}`, 25, 166);
  doc.text(`Reason: ${appointment.reason}`, 25, 173);
  doc.text(`Status: ${appointment.status.toUpperCase()}`, 25, 180);
  
  // Payment Details
  doc.setFont(undefined, 'bold');
  doc.text('Payment Details:', 20, 195);
  doc.setFont(undefined, 'normal');
  doc.text(`Amount: ${formatCurrencyWhole(appointment.amount)}`, 25, 205);
  doc.text(`Payment Status: ${appointment.paymentStatus.toUpperCase()}`, 25, 212);
  
  // Footer
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text('Generated on: ' + new Date().toLocaleString('en-IN'), 20, 270);
  doc.text('This is a computer-generated document. No signature required.', 20, 277);
  
  // Download
  doc.save(`Appointment_${appointment.appointmentNumber}.pdf`);
}

export function generatePrescriptionPDF(appointment: Appointment) {
  if (!appointment.prescription) return;
  
  const doc = new jsPDF();
  
  // Header
  doc.setFillColor(37, 99, 235);
  doc.rect(0, 0, 210, 40, 'F');
  
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(24);
  doc.text('SehatSaathi', 20, 20);
  doc.setFontSize(10);
  doc.text('Medical Prescription', 20, 28);
  
  // Prescription Details
  doc.setTextColor(0, 0, 0);
  doc.setFontSize(18);
  doc.text('Prescription', 20, 55);
  
  // Patient & Doctor Info
  doc.setFontSize(11);
  doc.setFont(undefined, 'bold');
  doc.text('Patient:', 20, 70);
  doc.setFont(undefined, 'normal');
  doc.text(appointment.patientName, 45, 70);
  
  doc.setFont(undefined, 'bold');
  doc.text('Doctor:', 120, 70);
  doc.setFont(undefined, 'normal');
  doc.text(appointment.doctorName, 145, 70);
  
  doc.setFont(undefined, 'bold');
  doc.text('Date:', 20, 77);
  doc.setFont(undefined, 'normal');
  doc.text(formatDateWithMonth(appointment.prescription.createdAt), 45, 77);
  
  // Diagnosis
  doc.setFont(undefined, 'bold');
  doc.text('Diagnosis:', 20, 92);
  doc.setFont(undefined, 'normal');
  const diagnosisLines = doc.splitTextToSize(appointment.prescription.diagnosis, 170);
  doc.text(diagnosisLines, 20, 102);
  
  // Medicines
  let yPosition = 102 + (diagnosisLines.length * 7) + 10;
  doc.setFont(undefined, 'bold');
  doc.text('Prescribed Medicines:', 20, yPosition);
  yPosition += 10;
  
  appointment.prescription.medicines.forEach((medicine, index) => {
    doc.setFont(undefined, 'bold');
    doc.text(`${index + 1}. ${medicine.name}`, 25, yPosition);
    yPosition += 7;
    
    doc.setFont(undefined, 'normal');
    doc.text(`   Dosage: ${medicine.dosage}`, 25, yPosition);
    yPosition += 5;
    doc.text(`   Duration: ${medicine.duration}`, 25, yPosition);
    yPosition += 5;
    doc.text(`   Instructions: ${medicine.instructions}`, 25, yPosition);
    yPosition += 10;
  });
  
  // Notes
  if (appointment.prescription.notes) {
    doc.setFont(undefined, 'bold');
    doc.text('Additional Notes:', 20, yPosition);
    yPosition += 7;
    doc.setFont(undefined, 'normal');
    const notesLines = doc.splitTextToSize(appointment.prescription.notes, 170);
    doc.text(notesLines, 20, yPosition);
  }
  
  // Footer
  doc.setFontSize(9);
  doc.setTextColor(100, 100, 100);
  doc.text('Generated on: ' + new Date().toLocaleString('en-IN'), 20, 270);
  doc.text('This is a computer-generated prescription.', 20, 277);
  
  // Download
  doc.save(`Prescription_${appointment.appointmentNumber}.pdf`);
}

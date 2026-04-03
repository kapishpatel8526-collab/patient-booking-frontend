# SehatSaathi - Demo Credentials

## Prerequisites

Before using the application, make sure to:
1. Start the backend server: `cd backend && npm run dev`
2. Seed the database: `cd backend && npm run seed`
3. Start the frontend: `cd frontend && npm run dev`

## Demo Login Credentials

**Patient Account:**
- Email: `patient@demo.com`
- Password: `password123`

**Doctor Accounts:**
- **Dr. Priya Sharma (Cardiologist)**
  - Email: `doctor@demo.com`
  - Password: `password123`
  - UPI ID: `drpriya@paytm`

- **Dr. Amit Patel (General Physician)**
  - Email: `amit.patel@demo.com`
  - Password: `password123`
  - UPI ID: `dramit@phonepe`

- **Dr. Sunita Verma (Pediatrician)**
  - Email: `sunita.verma@demo.com`
  - Password: `password123`
  - UPI ID: `drsunita@gpay`

## Application Features

### For Patients:
1. **Dashboard** - View appointment statistics and trends
2. **Book Appointment** - Select doctor, make payment via UPI QR code
3. **Appointments** - Track appointment status (pending/approved/completed)
4. **Download PDFs** - Get appointment confirmations and prescriptions
5. **Profile** - Manage personal information

### For Doctors:
1. **Dashboard** - View patient statistics and revenue analytics
2. **Manage Appointments** - Approve/reject appointments, set dates
3. **Add Prescriptions** - Create digital prescriptions for patients
4. **Patients** - Track all patients and their medical history
5. **Profile** - Update professional details and UPI information

## Testing the Complete Workflow

1. **Login as Patient** (`patient@demo.com`)
2. **Book an Appointment**:
   - Select a doctor
   - Fill in reason for consultation
   - Scan UPI QR code (mock payment in demo)
   - Confirm payment
3. **View Appointment Status** in "My Appointments"
4. **Logout and Login as Doctor** (`doctor@demo.com`)
5. **Approve the Appointment**:
   - Go to "Appointments" tab
   - Set appointment date and time
   - Approve the request
6. **Add Prescription** (after patient visit):
   - Add diagnosis
   - Add medicines with dosage and instructions
   - Save prescription
7. **Download PDFs**:
   - Both patient and doctor can download appointment PDFs
   - Download prescription PDFs after consultation

## Demo Data

After running the seed script, the database is populated with:
- 2 patient accounts
- 3 doctor accounts with different specializations
- 4 sample appointments showing different statuses
- 1 completed appointment with prescription

## Note

This application uses a **MongoDB database** for data persistence. All data is stored in the backend and accessible through REST APIs. Run `npm run seed` in the backend directory to reset and populate demo data.

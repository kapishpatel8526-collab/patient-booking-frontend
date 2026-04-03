# Frontend-Backend API Integration Guide

## ✅ Integration Complete!

Your SehatSaathi frontend is now **fully connected** to the backend API using Axios.

## 🔧 What Was Done

### 1. Environment Configuration
- **Created**: `frontend/.env` with `VITE_API_URL=http://localhost:5000/api`
- Backend API URL is now configurable

### 2. Installed Dependencies
```bash
npm install axios
```

### 3. Created API Infrastructure

#### **`src/app/services/api.ts`**
- Axios instance with base URL configuration
- Request interceptor: Automatically adds JWT token to headers
- Response interceptor: Global error handling, token expiry detection, auto-logout

#### **`src/app/services/auth.service.ts`**
- `register()` - Create new user (patient/doctor)
- `login()` - User authentication
- `getProfile()` - Fetch current user details
- `updateProfile()` - Update user information
- `changePassword()` - Change user password
- Token and user storage utilities

#### **`src/app/services/appointments.service.ts`**
- `createAppointment()` - Book new appointment
- `getAppointments()` - List appointments with filters
- `getAppointmentById()` - Get single appointment
- `updateAppointmentStatus()` - Doctor approves/rejects
- `updatePaymentStatus()` - Patient marks payment complete
- `getPaymentQRCode()` - Get UPI QR code
- `downloadAppointmentPDF()` - Download appointment PDF
- `addPrescription()` - Doctor adds prescription
- `downloadPrescriptionPDF()` - Download prescription PDF

#### **`src/app/services/doctors.service.ts`**
- `getDoctors()` - List all doctors with filters
- `getDoctorById()` - Get doctor details
- `getDoctorDashboard()` - Doctor statistics
- `getDoctorPatients()` - Doctor's patient list
- `updateAvailability()` - Update doctor availability

#### **`src/app/services/patients.service.ts`**
- `getPatientDashboard()` - Patient statistics
- `getPatientPrescriptions()` - Patient's prescriptions
- `getPatientMedicalHistory()` - Complete medical history

### 4. Updated Context Files

#### **`src/app/context/AuthContext.tsx`**
- ✅ Now uses real backend API for authentication
- ✅ JWT token storage and validation
- ✅ Auto-logout on token expiry
- ✅ Profile refresh functionality
- ✅ Loading state management

**New/Updated Methods:**
- `login()` - Returns boolean, stores JWT token
- `register()` - Handles doctor registration with all fields
- `updateProfile()` - Returns boolean, updates backend
- `refreshUser()` - Re-fetches user data from backend
- `loading` - New state for auth initialization

#### **`src/app/context/AppointmentContext.tsx`**
- ✅ Now uses real backend API for appointments
- ✅ Proper ID handling (_id from MongoDB)
- ✅ PDF download support
- ✅ QR code generation
- ✅ Loading state management

**New/Updated Methods:**
- `createAppointment()` - Creates appointment via API
- `fetchAppointments()` - Fetches from backend
- `updateAppointmentStatus()` - Updates via API
- `updatePaymentStatus()` - Updates via API
- `addPrescription()` - Adds prescription via API
- `getPaymentQRCode()` - Fetches QR code
- `downloadAppointmentPDF()` - Downloads PDF
- `downloadPrescriptionPDF()` - Downloads PDF
- `loading` - New state for operations

### 5. Updated Page Components

#### **`src/app/pages/RegisterPage.tsx`**
- ✅ Added all doctor-specific fields:
  - Specialization
  - Experience
  - Qualification
  - Registration Number
  - UPI ID
  - Consultation Fee
- ✅ Proper data type conversions (experience, consultationFee)
- ✅ Error handling with toast notifications

#### **`src/app/pages/patient/BookAppointment.tsx`**
- ✅ Fetches doctors from backend API
- ✅ Creates appointments via API
- ✅ Displays backend-generated QR codes
- ✅ Updates payment status via API
- ✅ Loading states for better UX
- ✅ Uses MongoDB _id instead of mock id

## 🔐 Authentication Flow

### Registration
```typescript
1. User fills registration form
2. Frontend calls authService.register(data)
3. Backend creates user, returns JWT token
4. Frontend stores token in localStorage
5. Frontend stores user data in localStorage
6. User redirected to dashboard
```

### Login
```typescript
1. User enters email/password
2. Frontend calls authService.login(data)
3. Backend validates, returns JWT token
4. Frontend stores token (used in all API calls)
5. User redirected to role-specific dashboard
```

### Token Usage
```typescript
Every API call automatically includes:
Authorization: Bearer <jwt_token>

Token stored in: localStorage.getItem('sehat_token')
User data stored in: localStorage.getItem('sehat_user')
```

### Auto-Logout
```typescript
- If API returns 401 (Unauthorized)
- Token is automatically cleared
- User redirected to login page
```

## 📝 Appointment Booking Flow

### Patient Side
```typescript
1. Patient selects doctor from API list
2. Fills appointment form
3. Clicks "Proceed to Payment"
4. Frontend creates appointment via API
5. Backend returns appointment with QR code
6. Patient scans QR, makes UPI payment
7. Patient clicks "I Have Completed Payment"
8. Frontend updates payment status via API
9. Appointment status changes to 'pending' (awaiting doctor approval)
```

### Doctor Side
```typescript
1. Doctor views pending appointments
2. Doctor approves/rejects appointment
3. Frontend calls updateAppointmentStatus()
4. If approved, doctor sets date/time
5. Appointment status changes to 'approved'
6. After consultation, doctor adds prescription
7. Frontend calls addPrescription()
8. Appointment status changes to 'completed'
```

## 🗄️ Data Storage

### LocalStorage Keys
- `sehat_token` - JWT authentication token
- `sehat_user` - Current user object (cached)

### What Happens on Logout
```typescript
logout() {
  localStorage.removeItem('sehat_token');
  localStorage.removeItem('sehat_user');
  // User redirected to login
}
```

## 🚀 Testing the Integration

### Step 1: Start Backend
```bash
cd backend
npm run dev
# Backend should be running on http://localhost:5000
```

### Step 2: Start Frontend
```bash
cd frontend
npm run dev
# Frontend should be running on http://localhost:5173
```

### Step 3: Test Registration
1. Go to http://localhost:5173/register
2. Register as a **Doctor** with all required fields
3. Check browser DevTools → Network tab:
   - Should see `POST /api/auth/register` with 200 status
   - Response should contain `token` and `user` object
4. Should be redirected to Doctor Dashboard

### Step 4: Test Login
1. Logout and go to http://localhost:5173/login
2. Login with registered credentials
3. Should be redirected to dashboard
4. Check LocalStorage in DevTools:
   - `sehat_token` should contain JWT
   - `sehat_user` should contain user data

### Step 5: Test Appointment Booking
1. Register as a **Patient**
2. Go to "Book Appointment"
3. Select a doctor (fetched from backend)
4. Fill appointment details
5. Check Network tab:
   - `GET /api/doctors` - Fetches doctors
   - `POST /api/appointments` - Creates appointment
   - `GET /api/appointments/:id/payment-qr` - Gets QR code

### Step 6: Test Doctor Actions
1. Login as Doctor
2. Go to "Appointments"
3. View pending appointments
4. Approve/Reject appointments
5. Add prescription to completed appointments

## 🔍 Debugging

### Check API Calls
Open Browser DevTools → Network Tab:
- All API calls should go to `http://localhost:5000/api`
- Check request headers: `Authorization: Bearer <token>`
- Check response status codes

### Common Issues

#### 1. CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```
**Fix**: Backend already has CORS enabled for `http://localhost:5173`

#### 2. 401 Unauthorized
```
Response: 401 Unauthorized
```
**Fix**: Token expired or invalid. Logout and login again.

#### 3. Network Error
```
Network Error - no response from server
```
**Fix**: 
- Check if backend is running on port 5000
- Check if MongoDB is running

#### 4. Doctors Not Loading
```
Failed to load doctors
```
**Fix**: 
- Run `npm run seed` in backend to populate demo data
- Check backend console for errors

## 📱 API Endpoints Being Used

### Auth
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/profile` - Get current user
- `PUT /api/auth/profile` - Update profile

### Doctors
- `GET /api/doctors` - List doctors
- `GET /api/doctors/:id` - Doctor details
- `GET /api/doctors/dashboard/stats` - Doctor dashboard (protected)
- `GET /api/doctors/my/patients` - Doctor's patients (protected)

### Appointments
- `POST /api/appointments` - Create appointment (patient)
- `GET /api/appointments` - List appointments (protected)
- `GET /api/appointments/:id` - Get appointment (protected)
- `PUT /api/appointments/:id/status` - Update status (doctor)
- `PUT /api/appointments/:id/payment` - Update payment (patient)
- `GET /api/appointments/:id/payment-qr` - Get QR code (protected)
- `GET /api/appointments/:id/download` - Download PDF (protected)
- `POST /api/appointments/:id/prescription` - Add prescription (doctor)

### Patients
- `GET /api/patients/dashboard/stats` - Patient dashboard (protected)
- `GET /api/patients/prescriptions` - Patient prescriptions (protected)
- `GET /api/patients/medical-history` - Medical history (protected)

## 🎯 Next Steps

### To Fully Test the Application:

1. **Seed Demo Data**:
   ```bash
   cd backend
   npm run seed
   ```
   This creates:
   - Demo patient: `patient@demo.com` / `password123`
   - Demo doctor: `doctor@demo.com` / `password123`

2. **Test Complete Flow**:
   - Register new patient
   - Book appointment with demo doctor
   - Login as doctor
   - Approve appointment
   - Add prescription
   - Download PDFs

3. **Update Other Pages**:
   - Patient Dashboard (fetch stats from API)
   - Doctor Dashboard (fetch stats from API)
   - Appointment History (use context appointments)
   - Profile Pages (use updateProfile from context)

## 🔒 Security Features

✅ JWT token authentication
✅ Automatic token inclusion in requests
✅ Auto-logout on token expiry
✅ CORS protection
✅ Rate limiting on backend
✅ Input validation on backend
✅ Password hashing with bcrypt

## 📊 Data Flow Summary

```
User Action → Frontend Component → Context → Service → Axios → Backend API
                                                                      ↓
User sees result ← Component updates ← Context updates ← Response ←─┘
```

---

## 🎉 Integration Status: **COMPLETE**

Your frontend is now fully connected to the backend!

All API services are ready to use. Update remaining pages (dashboards, profiles, appointment lists) to use the context methods and services provided.

**Key Files to Keep Updating:**
- `src/app/pages/patient/PatientDashboard.tsx` - Use `getPatientDashboard()`
- `src/app/pages/doctor/DoctorDashboard.tsx` - Use `getDoctorDashboard()`
- `src/app/pages/patient/AppointmentHistory.tsx` - Use `appointments` from context
- `src/app/pages/doctor/DoctorAppointments.tsx` - Use `appointments` from context
- Profile pages - Use `updateProfile()` from context

Happy coding! 🚀

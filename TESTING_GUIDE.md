# 🚀 Quick Start Guide - Testing Your API Integration

## Prerequisites Check ✅

1. **Backend Running**
   ```bash
   cd backend
   npm run dev
   ```
   Should show: `✓ Database connected successfully` and `Server running on port 5000`

2. **Frontend Running**
   ```bash
   cd frontend
   npm run dev
   ```
   Should open on: `http://localhost:5173`

## 🧪 Test Scenario 1: Complete Doctor & Patient Journey

### Step 1: Seed Demo Data (Backend)
```bash
cd backend
npm run seed
```

This creates:
- **Patient**: `patient@demo.com` / `password123`
- **Doctor**: `doctor@demo.com` / `password123`

### Step 2: Register a New Doctor

1. Go to http://localhost:5173/register
2. Select "I am a **Doctor**"
3. Fill all required fields:
   ```
   Full Name: Dr. Sarah Johnson
   Phone: +91 98765 54321
   Email: sarah@example.com
   Password: password123
   Specialization: Cardiologist
   Experience: 8 (years)
   Qualification: MBBS, MD Cardiology
   Registration Number: MED2024001
   UPI ID: drsarah@paytm
   Consultation Fee: 600 (optional, defaults to 500)
   ```
4. Click "Create Account"

**✅ Expected Result:**
- Success toast: "Registration successful!"
- Redirected to Doctor Dashboard
- Check DevTools → Network:
  - `POST /api/auth/register` → Status 201
  - Response contains `token` and `user` object
- Check LocalStorage:
  - `sehat_token`: JWT token
  - `sehat_user`: User object

### Step 3: Register a New Patient

1. Logout (click profile → Logout)
2. Go to http://localhost:5173/register
3. Select "I am a **Patient**"
4. Fill basic fields:
   ```
   Full Name: John Doe
   Phone: +91 98765 43210
   Email: john@example.com
   Password: password123
   ```
5. Click "Create Account"

**✅ Expected Result:**
- Success toast
- Redirected to Patient Dashboard

### Step 4: Book an Appointment (as Patient)

1. Logged in as Patient (john@example.com)
2. Navigate to "Book Appointment"
3. Wait for doctors to load (check DevTools: `GET /api/doctors`)
4. Select any doctor from dropdown
5. Fill reason: "Regular heart checkup"
6. Click "Proceed to Payment"

**✅ Expected Result:**
- Success dialog appears
- QR code displayed
- Check DevTools:
  - `POST /api/appointments` → Status 201
  - `GET /api/appointments/:id/payment-qr` → Status 200

7. Click "I Have Completed the Payment"

**✅ Expected Result:**
- Success message with appointment number
- Redirected to "My Appointments"
- Check DevTools:
  - `PUT /api/appointments/:id/payment` → Status 200

### Step 5: Approve Appointment (as Doctor)

1. Logout and login as Doctor (doctor@demo.com / password123)
2. Navigate to "Appointments"
3. Find the pending appointment
4. Click "Approve"
5. Set date (e.g., tomorrow) and time (e.g., 10:00)
6. Click "Confirm Approval"

**✅ Expected Result:**
- Appointment status changes to "Approved"
- Date and time displayed
- Check DevTools:
  - `PUT /api/appointments/:id/status` → Status 200

### Step 6: Add Prescription (as Doctor)

1. After appointment is completed (or mark as completed)
2. Click "Add Prescription"
3. Fill prescription details:
   ```
   Medicine: Aspirin
   Dosage: 75mg
   Duration: 30 days
   Instructions: Take once daily after breakfast
   
   Diagnosis: Mild hypertension
   Notes: Follow up after 1 month
   ```
4. Click "Save Prescription"

**✅ Expected Result:**
- Prescription added successfully
- Check DevTools:
  - `POST /api/appointments/:id/prescription` → Status 201

### Step 7: Download PDFs (as Patient)

1. Logout and login as Patient
2. Go to "Appointment History"
3. Find completed appointment
4. Click "Download Appointment PDF"
5. Click "Download Prescription PDF"

**✅ Expected Result:**
- PDFs download automatically
- Check DevTools:
  - `GET /api/appointments/:id/download` → Blob response
  - `GET /api/appointments/:id/prescription/download` → Blob response

## 🔧 Debugging Steps

### If Doctors Don't Load

**Problem**: Empty dropdown or "Failed to load doctors"  
**Check**:
1. Backend console - any errors?
2. Network tab - `GET /api/doctors` returns 200?
3. Response has `doctors` array?

**Fix**:
```bash
cd backend
npm run seed  # Ensure demo doctors exist
```

### If Login Fails

**Problem**: "Invalid email or password"  
**Check**:
1. Network tab - what's the response?
2. Is backend running?
3. MongoDB connected?

**Fix**:
- Check backend logs
- Verify MongoDB connection string in backend/.env
- Try registration instead

### If Token Not Saved

**Problem**: Repeated logouts or 401 errors  
**Check**:
1. LocalStorage → `sehat_token` exists?
2. Token format starts with "eyJ..."?

**Fix**:
- Check AuthContext.tsx line where token is stored
- Clear LocalStorage and re-login

### CORS Errors

**Problem**: "CORS policy blocked"  
**Fix**:
- Backend `.env` has `CLIENT_URL=http://localhost:5173`
- Restart backend after changing .env

## 📊 API Call Verification

Open DevTools → Network Tab (filter: Fetch/XHR)

### Expected API Calls During User Journey:

1. **Registration**: `POST /api/auth/register`
2. **Login**: `POST /api/auth/login`
3. **Get Profile**: `GET /api/auth/profile` (on page load)
4. **List Doctors**: `GET /api/doctors`
5. **Create Appointment**: `POST /api/appointments`
6. **Get QR Code**: `GET /api/appointments/:id/payment-qr`
7. **Update Payment**: `PUT /api/appointments/:id/payment`
8. **Update Status**: `PUT /api/appointments/:id/status`
9. **Add Prescription**: `POST /api/appointments/:id/prescription`
10. **Download PDF**: `GET /api/appointments/:id/download`

All should return status 200 or 201 (except 401 for unauthorized).

## 🎯 Success Criteria

✅ Can register doctor with all fields  
✅ Can register patient  
✅ Can login with registered credentials  
✅ Token stored in LocalStorage  
✅ Doctors load from backend API  
✅ Can create appointment  
✅ QR code displays  
✅ Payment status updates  
✅ Doctor can approve/reject  
✅ Doctor can add prescription  
✅ PDFs can be downloaded  
✅ Auto-logout on token expiry works  

## 🚨 Emergency Reset

If something breaks completely:

```bash
# Backend
cd backend
rm -rf node_modules
npm install
npm run seed

# Frontend
cd frontend
rm -rf node_modules
npm install

# Clear browser data
# DevTools → Application → Clear Storage → Clear site data
```

## 📞 Support

Check these files for detailed info:
- `frontend/API_INTEGRATION_GUIDE.md` - Complete integration docs
- `frontend/API_IMPLEMENTATION_STATUS.md` - Checklist
- `backend/README.md` - Backend API documentation

---

**Your API integration is ready to test!** 🎉

Start with the complete journey above, then test edge cases like rejected appointments, multiple appointments, etc.

# Hospital Management System - Backend

A comprehensive hospital management system built with Node.js, Express, and MySQL.

## Features

- User authentication (JWT-based)
- Role-based access control (Patient, Doctor, Admin)
- Department management
- Doctor management
- Patient profile management
- Appointment scheduling
- Medical records management
- Prescription management
- Admin dashboard with statistics

## Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MySQL
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcryptjs
- **Validation:** express-validator
- **File Uploads:** multer

## Database Schema (7 Tables)

1. **users** - User authentication and basic info
2. **departments** - Hospital departments
3. **doctors** - Doctor profiles and specializations
4. **patients** - Patient profiles and medical info
5. **appointments** - Appointment scheduling
6. **medical_records** - Patient medical history
7. **prescriptions** - Medicine prescriptions

## Setup

1. Create a `.env` file in the backend folder:

```env
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=hospital_management_db
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=admin@hospital.com
ADMIN_PASSWORD=admin123
ADMIN_USERNAME=admin
```

2. Install dependencies:

```bash
cd backend
npm install
```

3. Start the server:

```bash
npm run dev
```

The server will automatically:
- Create the database if it doesn't exist
- Create all required tables
- Insert default departments
- Create a default admin user

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get current user profile

### Departments
- `GET /api/departments` - Get all departments
- `GET /api/departments/:id` - Get department by ID
- `POST /api/departments` - Create department (Admin)
- `PUT /api/departments/:id` - Update department (Admin)
- `DELETE /api/departments/:id` - Delete department (Admin)

### Doctors
- `GET /api/doctors` - Get all doctors
- `GET /api/doctors/:id` - Get doctor by ID
- `GET /api/doctors/:id/schedule` - Get doctor's schedule
- `POST /api/doctors` - Create doctor (Admin)
- `PUT /api/doctors/:id` - Update doctor (Admin/Doctor)
- `DELETE /api/doctors/:id` - Delete doctor (Admin)

### Patients
- `GET /api/patients/me` - Get own profile
- `POST /api/patients/profile` - Create patient profile
- `PUT /api/patients/profile` - Update patient profile
- `GET /api/patients` - Get all patients (Admin/Doctor)
- `GET /api/patients/:id` - Get patient by ID (Admin/Doctor)
- `GET /api/patients/:id/history` - Get patient medical history (Admin/Doctor)

### Appointments
- `GET /api/appointments/my` - Get own appointments
- `POST /api/appointments` - Create appointment
- `PUT /api/appointments/:id/cancel` - Cancel appointment
- `GET /api/appointments` - Get all appointments (Admin/Doctor)
- `PUT /api/appointments/:id/status` - Update status (Admin/Doctor)

### Medical Records
- `GET /api/medical-records/my` - Get own medical records
- `POST /api/medical-records` - Create record (Doctor)
- `PUT /api/medical-records/:id` - Update record (Doctor)
- `GET /api/medical-records` - Get all records (Admin/Doctor)

### Prescriptions
- `GET /api/prescriptions/my` - Get own prescriptions
- `POST /api/prescriptions` - Create prescription (Doctor)
- `PUT /api/prescriptions/:id` - Update prescription (Doctor)
- `GET /api/prescriptions` - Get all prescriptions (Admin/Doctor)

### Admin
- `GET /api/admin/dashboard` - Get dashboard statistics
- `GET /api/admin/users` - Get all users
- `POST /api/admin/users` - Create user
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/reports` - Get reports

## Default Credentials

- **Admin:** admin@hospital.com / admin123


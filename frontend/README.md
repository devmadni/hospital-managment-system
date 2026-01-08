# Hospital Management System - Frontend

A modern React-based frontend for the Hospital Management System.

## Features

- Beautiful, responsive UI with teal/turquoise theme
- User authentication (Login/Register)
- Role-based navigation (Patient, Doctor, Admin)
- Department browsing
- Doctor search and filtering
- Appointment booking and management
- Patient profile management
- Medical records viewing
- Admin dashboard with statistics
- Doctor management (Admin)

## Tech Stack

- **Framework:** React 18
- **Routing:** React Router DOM 6
- **HTTP Client:** Axios
- **Styling:** Custom CSS with CSS Variables

## Setup

1. Install dependencies:

```bash
cd frontend
npm install
```

2. Start the development server:

```bash
npm start
```

The frontend will run on `http://localhost:3000` and proxy API requests to `http://localhost:5001`.

## Project Structure

```
frontend/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.js
│   │   └── Navbar.css
│   ├── context/
│   │   └── AuthContext.js
│   ├── pages/
│   │   ├── Landing.js/css
│   │   ├── Login.js
│   │   ├── Register.js
│   │   ├── Auth.css
│   │   ├── Dashboard.js/css
│   │   ├── Departments.js/css
│   │   ├── Doctors.js/css
│   │   ├── DoctorDetail.js/css
│   │   ├── Appointments.js/css
│   │   ├── BookAppointment.js/css
│   │   ├── PatientProfile.js/css
│   │   ├── MedicalRecords.js/css
│   │   └── AdminDashboard.js/css
│   ├── services/
│   │   └── api.js
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
└── package.json
```

## Pages

- **Landing** - Public homepage with features overview
- **Login/Register** - User authentication
- **Dashboard** - User dashboard with quick actions
- **Departments** - Browse hospital departments
- **Doctors** - Search and filter doctors
- **Doctor Detail** - View doctor profile
- **Book Appointment** - Schedule appointment
- **Appointments** - View and manage appointments
- **Patient Profile** - Manage patient information
- **Medical Records** - View medical history and prescriptions
- **Admin Dashboard** - Admin statistics and management

## User Roles

1. **Patient** - Can view departments/doctors, book appointments, view medical records
2. **Doctor** - Can manage appointments, create medical records/prescriptions
3. **Admin** - Full access to all features, can add doctors and manage users


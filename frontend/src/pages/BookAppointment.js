import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { doctorsAPI, departmentsAPI, appointmentsAPI, patientsAPI } from '../services/api';
import './BookAppointment.css';

const BookAppointment = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const preselectedDoctor = searchParams.get('doctor');

  const [departments, setDepartments] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [hasProfile, setHasProfile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [formData, setFormData] = useState({
    department_id: '',
    doctor_id: preselectedDoctor || '',
    appointment_date: '',
    appointment_time: '',
    type: 'CONSULTATION',
    symptoms: ''
  });

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (formData.department_id) {
      fetchDoctors();
    }
  }, [formData.department_id]);

  const fetchInitialData = async () => {
    try {
      // Check if patient has profile
      try {
        await patientsAPI.getMyProfile();
        setHasProfile(true);
      } catch (err) {
        setHasProfile(false);
      }

      const deptResponse = await departmentsAPI.getAll();
      setDepartments(deptResponse.data.departments);

      // If doctor is preselected, fetch their info
      if (preselectedDoctor) {
        const docResponse = await doctorsAPI.getById(preselectedDoctor);
        const doctor = docResponse.data.doctor;
        setFormData(prev => ({
          ...prev,
          department_id: doctor.department_id.toString(),
          doctor_id: doctor.id.toString()
        }));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDoctors = async () => {
    try {
      const response = await doctorsAPI.getAll({ 
        department_id: formData.department_id,
        available: 'true'
      });
      setDoctors(response.data.doctors);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
    
    if (name === 'department_id') {
      setFormData(prev => ({ ...prev, doctor_id: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      await appointmentsAPI.create(formData);
      setSuccess('Appointment booked successfully!');
      setTimeout(() => navigate('/appointments'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to book appointment');
    } finally {
      setSubmitting(false);
    }
  };

  // Generate time slots
  const timeSlots = [];
  for (let hour = 9; hour <= 17; hour++) {
    for (let min = 0; min < 60; min += 30) {
      if (hour === 17 && min > 0) break;
      const time = `${hour.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
      timeSlots.push(time);
    }
  }

  // Get minimum date (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  if (!hasProfile) {
    return (
      <div className="page-container">
        <div className="profile-required">
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>Complete Your Profile First</h3>
            <p>You need to complete your patient profile before booking an appointment.</p>
            <button 
              className="btn btn-primary"
              onClick={() => navigate('/profile')}
            >
              Complete Profile
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="book-appointment-page">
        <div className="page-header">
          <h1 className="page-title">Book an Appointment</h1>
          <p className="page-subtitle">Schedule a visit with our healthcare professionals</p>
        </div>

        <div className="booking-card">
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-section">
              <h3>Select Doctor</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="department_id">Department *</label>
                  <select
                    id="department_id"
                    name="department_id"
                    value={formData.department_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Department</option>
                    {departments.map(dept => (
                      <option key={dept.id} value={dept.id}>{dept.name}</option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="doctor_id">Doctor *</label>
                  <select
                    id="doctor_id"
                    name="doctor_id"
                    value={formData.doctor_id}
                    onChange={handleChange}
                    required
                    disabled={!formData.department_id}
                  >
                    <option value="">Select Doctor</option>
                    {doctors.map(doc => (
                      <option key={doc.id} value={doc.id}>
                        Dr. {doc.username} - {doc.specialization}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3>Appointment Details</h3>
              
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="appointment_date">Date *</label>
                  <input
                    type="date"
                    id="appointment_date"
                    name="appointment_date"
                    value={formData.appointment_date}
                    onChange={handleChange}
                    min={minDate}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="appointment_time">Time *</label>
                  <select
                    id="appointment_time"
                    name="appointment_time"
                    value={formData.appointment_time}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Time</option>
                    {timeSlots.map(time => (
                      <option key={time} value={time}>{time}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="type">Appointment Type</label>
                <select
                  id="type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                >
                  <option value="CONSULTATION">🩺 Consultation</option>
                  <option value="FOLLOW_UP">🔄 Follow-up</option>
                  <option value="ROUTINE_CHECKUP">✅ Routine Checkup</option>
                  <option value="EMERGENCY">🚨 Emergency</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="symptoms">Symptoms / Reason for Visit</label>
                <textarea
                  id="symptoms"
                  name="symptoms"
                  value={formData.symptoms}
                  onChange={handleChange}
                  placeholder="Describe your symptoms or reason for visit..."
                  rows="4"
                ></textarea>
              </div>
            </div>

            <div className="form-actions">
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => navigate(-1)}
              >
                Cancel
              </button>
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={submitting}
              >
                {submitting ? 'Booking...' : 'Book Appointment'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookAppointment;


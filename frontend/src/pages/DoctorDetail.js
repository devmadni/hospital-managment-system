import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doctorsAPI } from '../services/api';
import './DoctorDetail.css';

const DoctorDetail = () => {
  const { id } = useParams();
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDoctor();
  }, [id]);

  const fetchDoctor = async () => {
    try {
      const response = await doctorsAPI.getById(id);
      setDoctor(response.data.doctor);
    } catch (error) {
      console.error('Error fetching doctor:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  if (!doctor) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <div className="empty-state-icon">👨‍⚕️</div>
          <h3>Doctor Not Found</h3>
          <p>The doctor you're looking for doesn't exist.</p>
          <Link to="/doctors" className="btn btn-primary">
            Browse Doctors
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="doctor-detail-page">
        <div className="doctor-profile-card">
          <div className="profile-header">
            <div className="doctor-avatar large">
              {doctor.username.charAt(0).toUpperCase()}
            </div>
            <div className="profile-info">
              <h1>Dr. {doctor.username}</h1>
              <p className="specialization">{doctor.specialization}</p>
              <p className="department">{doctor.department_name}</p>
              <span className={`availability-badge ${doctor.is_available ? 'available' : 'unavailable'}`}>
                {doctor.is_available ? '● Available for Appointments' : '○ Currently Unavailable'}
              </span>
            </div>
          </div>

          <div className="profile-stats">
            <div className="stat-item">
              <span className="stat-value">{doctor.experience_years}</span>
              <span className="stat-label">Years Experience</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">${doctor.consultation_fee}</span>
              <span className="stat-label">Consultation Fee</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">{doctor.qualification}</span>
              <span className="stat-label">Qualification</span>
            </div>
          </div>

          {doctor.bio && (
            <div className="profile-section">
              <h3>About</h3>
              <p>{doctor.bio}</p>
            </div>
          )}

          <div className="profile-section">
            <h3>Contact Information</h3>
            <div className="contact-grid">
              <div className="contact-item">
                <span className="icon">📧</span>
                <span>{doctor.email}</span>
              </div>
              {doctor.phone && (
                <div className="contact-item">
                  <span className="icon">📱</span>
                  <span>{doctor.phone}</span>
                </div>
              )}
              <div className="contact-item">
                <span className="icon">🏥</span>
                <span>{doctor.department_name} Department</span>
              </div>
              <div className="contact-item">
                <span className="icon">🆔</span>
                <span>License: {doctor.license_number}</span>
              </div>
            </div>
          </div>

          <div className="profile-actions">
            {doctor.is_available ? (
              <Link to={`/book-appointment?doctor=${doctor.id}`} className="btn btn-primary btn-lg">
                📅 Book Appointment
              </Link>
            ) : (
              <button className="btn btn-secondary btn-lg" disabled>
                Currently Unavailable
              </button>
            )}
            <Link to="/doctors" className="btn btn-secondary btn-lg">
              ← Back to Doctors
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DoctorDetail;


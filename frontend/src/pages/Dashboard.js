import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { appointmentsAPI, patientsAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [patientProfile, setPatientProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      const appointmentsRes = await appointmentsAPI.getMy();
      setAppointments(appointmentsRes.data.appointments.slice(0, 5));

      if (user.role === 'PATIENT') {
        try {
          const profileRes = await patientsAPI.getMyProfile();
          setPatientProfile(profileRes.data.patient);
        } catch (err) {
          // Profile might not exist yet
        }
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const statusMap = {
      'SCHEDULED': 'badge-warning',
      'CONFIRMED': 'badge-info',
      'IN_PROGRESS': 'badge-primary',
      'COMPLETED': 'badge-success',
      'CANCELLED': 'badge-danger',
      'NO_SHOW': 'badge-danger'
    };
    return statusMap[status] || 'badge-info';
  };

  const upcomingAppointments = appointments.filter(
    apt => ['SCHEDULED', 'CONFIRMED'].includes(apt.status)
  );

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  return (
    <div className="page-container">
      <div className="dashboard">
        <div className="dashboard-header">
          <div className="welcome-section">
            <h1>Welcome back, {user.username}! 👋</h1>
            <p>Here's what's happening with your health today.</p>
          </div>
          {user.role === 'PATIENT' && (
            <Link to="/book-appointment" className="btn btn-primary">
              📅 Book Appointment
            </Link>
          )}
        </div>

        {user.role === 'PATIENT' && !patientProfile && (
          <div className="alert alert-info profile-alert">
            <span>📋</span>
            <div>
              <strong>Complete Your Profile</strong>
              <p>Please complete your patient profile to book appointments.</p>
            </div>
            <Link to="/profile" className="btn btn-sm btn-primary">
              Complete Profile
            </Link>
          </div>
        )}

        <div className="dashboard-grid">
          <div className="dashboard-main">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Upcoming Appointments</h2>
                <Link to="/appointments" className="btn btn-sm btn-secondary">
                  View All
                </Link>
              </div>

              {upcomingAppointments.length > 0 ? (
                <div className="appointments-list">
                  {upcomingAppointments.map(appointment => (
                    <div key={appointment.id} className="appointment-item">
                      <div className="appointment-date">
                        <span className="day">
                          {new Date(appointment.appointment_date).getDate()}
                        </span>
                        <span className="month">
                          {new Date(appointment.appointment_date).toLocaleString('default', { month: 'short' })}
                        </span>
                      </div>
                      <div className="appointment-info">
                        <h4>
                          {user.role === 'PATIENT' 
                            ? `Dr. ${appointment.doctor_name}` 
                            : appointment.patient_name
                          }
                        </h4>
                        <p>
                          {appointment.specialization || appointment.type} • {appointment.appointment_time}
                        </p>
                      </div>
                      <span className={`badge ${getStatusBadge(appointment.status)}`}>
                        {appointment.status}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-state-icon">📅</div>
                  <h3>No Upcoming Appointments</h3>
                  <p>You don't have any scheduled appointments.</p>
                  {user.role === 'PATIENT' && (
                    <Link to="/book-appointment" className="btn btn-primary btn-sm">
                      Book Now
                    </Link>
                  )}
                </div>
              )}
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Recent Activity</h2>
              </div>
              <div className="activity-list">
                {appointments.slice(0, 3).map(appointment => (
                  <div key={appointment.id} className="activity-item">
                    <div className={`activity-icon ${appointment.status === 'COMPLETED' ? 'success' : 'pending'}`}>
                      {appointment.status === 'COMPLETED' ? '✓' : '○'}
                    </div>
                    <div className="activity-content">
                      <p>
                        {appointment.status === 'COMPLETED' ? 'Completed' : 'Scheduled'} appointment with{' '}
                        <strong>
                          {user.role === 'PATIENT' 
                            ? `Dr. ${appointment.doctor_name}` 
                            : appointment.patient_name
                          }
                        </strong>
                      </p>
                      <span className="activity-time">
                        {new Date(appointment.appointment_date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
                {appointments.length === 0 && (
                  <p className="text-muted text-center" style={{ padding: '20px' }}>
                    No recent activity
                  </p>
                )}
              </div>
            </div>
          </div>

          <div className="dashboard-sidebar">
            <div className="card quick-actions">
              <h3>Quick Actions</h3>
              <div className="action-buttons">
                {user.role === 'PATIENT' && (
                  <>
                    <Link to="/book-appointment" className="action-btn">
                      <span className="action-icon">📅</span>
                      <span>Book Appointment</span>
                    </Link>
                    <Link to="/medical-records" className="action-btn">
                      <span className="action-icon">📋</span>
                      <span>Medical Records</span>
                    </Link>
                    <Link to="/profile" className="action-btn">
                      <span className="action-icon">👤</span>
                      <span>My Profile</span>
                    </Link>
                  </>
                )}
                <Link to="/doctors" className="action-btn">
                  <span className="action-icon">👨‍⚕️</span>
                  <span>Find Doctors</span>
                </Link>
                <Link to="/departments" className="action-btn">
                  <span className="action-icon">🏥</span>
                  <span>Departments</span>
                </Link>
              </div>
            </div>

            {user.role === 'PATIENT' && patientProfile && (
              <div className="card profile-summary">
                <h3>Profile Summary</h3>
                <div className="profile-details">
                  <div className="detail-item">
                    <span className="label">Blood Group</span>
                    <span className="value">{patientProfile.blood_group || 'N/A'}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Gender</span>
                    <span className="value">{patientProfile.gender}</span>
                  </div>
                  <div className="detail-item">
                    <span className="label">Emergency Contact</span>
                    <span className="value">{patientProfile.emergency_contact || 'N/A'}</span>
                  </div>
                </div>
                <Link to="/profile" className="btn btn-secondary btn-sm" style={{ width: '100%', marginTop: '16px' }}>
                  Edit Profile
                </Link>
              </div>
            )}

            <div className="card health-tip">
              <div className="tip-icon">💡</div>
              <h3>Health Tip</h3>
              <p>Regular check-ups can help detect potential health issues early. Book your routine checkup today!</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;


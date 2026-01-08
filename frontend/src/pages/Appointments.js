import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { appointmentsAPI } from '../services/api';
import './Appointments.css';

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    fetchAppointments();
  }, [filter]);

  const fetchAppointments = async () => {
    setLoading(true);
    try {
      const params = filter ? { status: filter } : {};
      const response = await appointmentsAPI.getMy(params);
      setAppointments(response.data.appointments);
    } catch (error) {
      console.error('Error fetching appointments:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;
    
    try {
      await appointmentsAPI.cancel(id);
      fetchAppointments();
    } catch (error) {
      alert(error.response?.data?.error || 'Failed to cancel appointment');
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

  const getTypeIcon = (type) => {
    const typeMap = {
      'CONSULTATION': '🩺',
      'FOLLOW_UP': '🔄',
      'EMERGENCY': '🚨',
      'ROUTINE_CHECKUP': '✅'
    };
    return typeMap[type] || '📋';
  };

  return (
    <div className="page-container">
      <div className="appointments-page">
        <div className="page-header">
          <div>
            <h1 className="page-title">My Appointments</h1>
            <p className="page-subtitle">View and manage your appointments</p>
          </div>
          {user.role === 'PATIENT' && (
            <Link to="/book-appointment" className="btn btn-primary">
              📅 Book New Appointment
            </Link>
          )}
        </div>

        <div className="filter-tabs">
          <button 
            className={`tab ${filter === '' ? 'active' : ''}`}
            onClick={() => setFilter('')}
          >
            All
          </button>
          <button 
            className={`tab ${filter === 'SCHEDULED' ? 'active' : ''}`}
            onClick={() => setFilter('SCHEDULED')}
          >
            Scheduled
          </button>
          <button 
            className={`tab ${filter === 'CONFIRMED' ? 'active' : ''}`}
            onClick={() => setFilter('CONFIRMED')}
          >
            Confirmed
          </button>
          <button 
            className={`tab ${filter === 'COMPLETED' ? 'active' : ''}`}
            onClick={() => setFilter('COMPLETED')}
          >
            Completed
          </button>
          <button 
            className={`tab ${filter === 'CANCELLED' ? 'active' : ''}`}
            onClick={() => setFilter('CANCELLED')}
          >
            Cancelled
          </button>
        </div>

        {loading ? (
          <div className="loading-state">Loading appointments...</div>
        ) : appointments.length > 0 ? (
          <div className="appointments-list">
            {appointments.map(appointment => (
              <div key={appointment.id} className="appointment-card">
                <div className="appointment-date-section">
                  <div className="date-box">
                    <span className="day">
                      {new Date(appointment.appointment_date).getDate()}
                    </span>
                    <span className="month">
                      {new Date(appointment.appointment_date).toLocaleString('default', { month: 'short' })}
                    </span>
                    <span className="year">
                      {new Date(appointment.appointment_date).getFullYear()}
                    </span>
                  </div>
                  <span className="time">{appointment.appointment_time}</span>
                </div>

                <div className="appointment-details">
                  <div className="appointment-header">
                    <h3>
                      {user.role === 'PATIENT' 
                        ? `Dr. ${appointment.doctor_name}` 
                        : appointment.patient_name
                      }
                    </h3>
                    <span className={`badge ${getStatusBadge(appointment.status)}`}>
                      {appointment.status}
                    </span>
                  </div>
                  
                  <div className="appointment-meta">
                    {user.role === 'PATIENT' && (
                      <>
                        <span className="meta-item">
                          <strong>Specialization:</strong> {appointment.specialization}
                        </span>
                        <span className="meta-item">
                          <strong>Department:</strong> {appointment.department_name}
                        </span>
                      </>
                    )}
                    <span className="meta-item">
                      <strong>Type:</strong> {getTypeIcon(appointment.type)} {appointment.type}
                    </span>
                  </div>

                  {appointment.symptoms && (
                    <div className="symptoms">
                      <strong>Symptoms:</strong> {appointment.symptoms}
                    </div>
                  )}

                  {appointment.notes && (
                    <div className="notes">
                      <strong>Notes:</strong> {appointment.notes}
                    </div>
                  )}
                </div>

                <div className="appointment-actions">
                  {['SCHEDULED', 'CONFIRMED'].includes(appointment.status) && (
                    <button 
                      className="btn btn-danger btn-sm"
                      onClick={() => handleCancel(appointment.id)}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="empty-state">
            <div className="empty-state-icon">📅</div>
            <h3>No Appointments Found</h3>
            <p>
              {filter 
                ? `You don't have any ${filter.toLowerCase()} appointments.`
                : "You haven't booked any appointments yet."
              }
            </p>
            {user.role === 'PATIENT' && (
              <Link to="/book-appointment" className="btn btn-primary">
                Book Your First Appointment
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Appointments;


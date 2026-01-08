import React, { useState, useEffect } from 'react';
import { adminAPI, doctorsAPI, departmentsAPI } from '../services/api';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Modal states
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [departments, setDepartments] = useState([]);
  const [doctorForm, setDoctorForm] = useState({
    username: '',
    email: '',
    password: '',
    phone: '',
    department_id: '',
    specialization: '',
    qualification: '',
    license_number: '',
    experience_years: '',
    consultation_fee: '',
    bio: ''
  });
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    fetchDashboardData();
    fetchDepartments();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const response = await adminAPI.getDashboard();
      setStats(response.data.stats);
      setRecentAppointments(response.data.recent_appointments);
    } catch (error) {
      console.error('Error fetching dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await departmentsAPI.getAll();
      setDepartments(response.data.departments);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const handleDoctorFormChange = (e) => {
    const { name, value } = e.target;
    setDoctorForm(prev => ({ ...prev, [name]: value }));
    setFormError('');
  };

  const handleCreateDoctor = async (e) => {
    e.preventDefault();
    setFormLoading(true);
    setFormError('');

    try {
      await doctorsAPI.create(doctorForm);
      setShowDoctorModal(false);
      setDoctorForm({
        username: '', email: '', password: '', phone: '',
        department_id: '', specialization: '', qualification: '',
        license_number: '', experience_years: '', consultation_fee: '', bio: ''
      });
      fetchDashboardData();
    } catch (err) {
      setFormError(err.response?.data?.error || 'Failed to create doctor');
    } finally {
      setFormLoading(false);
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

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  return (
    <div className="page-container">
      <div className="admin-dashboard">
        <div className="page-header">
          <div>
            <h1 className="page-title">Admin Dashboard</h1>
            <p className="page-subtitle">Manage your hospital system</p>
          </div>
          <button className="btn btn-primary" onClick={() => setShowDoctorModal(true)}>
            + Add Doctor
          </button>
        </div>

        {/* Stats Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon patients">👥</div>
            <div className="stat-info">
              <span className="stat-value">{stats?.total_patients || 0}</span>
              <span className="stat-label">Total Patients</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon doctors">👨‍⚕️</div>
            <div className="stat-info">
              <span className="stat-value">{stats?.total_doctors || 0}</span>
              <span className="stat-label">Total Doctors</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon appointments">📅</div>
            <div className="stat-info">
              <span className="stat-value">{stats?.today_appointments || 0}</span>
              <span className="stat-label">Today's Appointments</span>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon departments">🏥</div>
            <div className="stat-info">
              <span className="stat-value">{stats?.total_departments || 0}</span>
              <span className="stat-label">Departments</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="admin-tabs">
          <button 
            className={`tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            Overview
          </button>
          <button 
            className={`tab ${activeTab === 'appointments' ? 'active' : ''}`}
            onClick={() => setActiveTab('appointments')}
          >
            Recent Appointments
          </button>
        </div>

        {activeTab === 'overview' && (
          <div className="overview-grid">
            <div className="card">
              <div className="card-header">
                <h2 className="card-title">Quick Stats</h2>
              </div>
              <div className="quick-stats">
                <div className="quick-stat">
                  <span className="label">Pending Appointments</span>
                  <span className="value">{stats?.pending_appointments || 0}</span>
                </div>
                <div className="quick-stat">
                  <span className="label">Total Appointments</span>
                  <span className="value">{stats?.total_appointments || 0}</span>
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-header">
                <h2 className="card-title">System Overview</h2>
              </div>
              <div className="system-info">
                <p>Hospital Management System is running smoothly.</p>
                <ul>
                  <li>✅ Database connected</li>
                  <li>✅ All services operational</li>
                  <li>✅ {stats?.total_patients || 0} registered patients</li>
                  <li>✅ {stats?.total_doctors || 0} active doctors</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'appointments' && (
          <div className="card">
            <div className="card-header">
              <h2 className="card-title">Recent Appointments</h2>
            </div>
            {recentAppointments.length > 0 ? (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>Patient</th>
                      <th>Doctor</th>
                      <th>Date</th>
                      <th>Time</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentAppointments.map(apt => (
                      <tr key={apt.id}>
                        <td>{apt.patient_name}</td>
                        <td>Dr. {apt.doctor_name}</td>
                        <td>{new Date(apt.appointment_date).toLocaleDateString()}</td>
                        <td>{apt.appointment_time}</td>
                        <td>
                          <span className={`badge ${getStatusBadge(apt.status)}`}>
                            {apt.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-muted text-center" style={{ padding: '40px' }}>
                No appointments yet
              </p>
            )}
          </div>
        )}

        {/* Add Doctor Modal */}
        {showDoctorModal && (
          <div className="modal-overlay" onClick={() => setShowDoctorModal(false)}>
            <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <h2 className="modal-title">Add New Doctor</h2>
                <button className="modal-close" onClick={() => setShowDoctorModal(false)}>×</button>
              </div>

              {formError && <div className="alert alert-error">{formError}</div>}

              <form onSubmit={handleCreateDoctor}>
                <div className="form-row">
                  <div className="form-group">
                    <label>Full Name *</label>
                    <input
                      type="text"
                      name="username"
                      value={doctorForm.username}
                      onChange={handleDoctorFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Email *</label>
                    <input
                      type="email"
                      name="email"
                      value={doctorForm.email}
                      onChange={handleDoctorFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Password *</label>
                    <input
                      type="password"
                      name="password"
                      value={doctorForm.password}
                      onChange={handleDoctorFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      name="phone"
                      value={doctorForm.phone}
                      onChange={handleDoctorFormChange}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Department *</label>
                    <select
                      name="department_id"
                      value={doctorForm.department_id}
                      onChange={handleDoctorFormChange}
                      required
                    >
                      <option value="">Select Department</option>
                      {departments.map(dept => (
                        <option key={dept.id} value={dept.id}>{dept.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Specialization *</label>
                    <input
                      type="text"
                      name="specialization"
                      value={doctorForm.specialization}
                      onChange={handleDoctorFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Qualification *</label>
                    <input
                      type="text"
                      name="qualification"
                      value={doctorForm.qualification}
                      onChange={handleDoctorFormChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>License Number *</label>
                    <input
                      type="text"
                      name="license_number"
                      value={doctorForm.license_number}
                      onChange={handleDoctorFormChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Experience (Years)</label>
                    <input
                      type="number"
                      name="experience_years"
                      value={doctorForm.experience_years}
                      onChange={handleDoctorFormChange}
                      min="0"
                    />
                  </div>
                  <div className="form-group">
                    <label>Consultation Fee ($)</label>
                    <input
                      type="number"
                      name="consultation_fee"
                      value={doctorForm.consultation_fee}
                      onChange={handleDoctorFormChange}
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Bio</label>
                  <textarea
                    name="bio"
                    value={doctorForm.bio}
                    onChange={handleDoctorFormChange}
                    rows="3"
                  ></textarea>
                </div>

                <div className="modal-actions">
                  <button type="button" className="btn btn-secondary" onClick={() => setShowDoctorModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary" disabled={formLoading}>
                    {formLoading ? 'Creating...' : 'Create Doctor'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;


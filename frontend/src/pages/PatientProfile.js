import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { patientsAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import './PatientProfile.css';

const PatientProfile = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [isEditing, setIsEditing] = useState(false);

  const [formData, setFormData] = useState({
    date_of_birth: '',
    gender: '',
    blood_group: '',
    address: '',
    emergency_contact: '',
    emergency_contact_name: '',
    allergies: '',
    chronic_conditions: ''
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await patientsAPI.getMyProfile();
      const profileData = response.data.patient;
      setProfile(profileData);
      setFormData({
        date_of_birth: profileData.date_of_birth?.split('T')[0] || '',
        gender: profileData.gender || '',
        blood_group: profileData.blood_group || '',
        address: profileData.address || '',
        emergency_contact: profileData.emergency_contact || '',
        emergency_contact_name: profileData.emergency_contact_name || '',
        allergies: profileData.allergies || '',
        chronic_conditions: profileData.chronic_conditions || ''
      });
    } catch (err) {
      // Profile doesn't exist, show create form
      setIsEditing(true);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      if (profile) {
        await patientsAPI.updateProfile(formData);
        setSuccess('Profile updated successfully!');
      } else {
        await patientsAPI.createProfile(formData);
        setSuccess('Profile created successfully!');
      }
      setIsEditing(false);
      fetchProfile();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save profile');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  return (
    <div className="page-container">
      <div className="patient-profile-page">
        <div className="page-header">
          <h1 className="page-title">My Profile</h1>
          <p className="page-subtitle">Manage your personal and medical information</p>
        </div>

        <div className="profile-grid">
          <div className="profile-card main-profile">
            <div className="profile-header">
              <div className="profile-avatar">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="profile-name">
                <h2>{user.username}</h2>
                <p>{user.email}</p>
                {user.phone && <p>📱 {user.phone}</p>}
              </div>
              {profile && !isEditing && (
                <button 
                  className="btn btn-secondary btn-sm"
                  onClick={() => setIsEditing(true)}
                >
                  Edit Profile
                </button>
              )}
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            {isEditing ? (
              <form onSubmit={handleSubmit} className="profile-form">
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="date_of_birth">Date of Birth *</label>
                    <input
                      type="date"
                      id="date_of_birth"
                      name="date_of_birth"
                      value={formData.date_of_birth}
                      onChange={handleChange}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="gender">Gender *</label>
                    <select
                      id="gender"
                      name="gender"
                      value={formData.gender}
                      onChange={handleChange}
                      required
                    >
                      <option value="">Select Gender</option>
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="blood_group">Blood Group</label>
                    <select
                      id="blood_group"
                      name="blood_group"
                      value={formData.blood_group}
                      onChange={handleChange}
                    >
                      <option value="">Select Blood Group</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="emergency_contact">Emergency Contact</label>
                    <input
                      type="tel"
                      id="emergency_contact"
                      name="emergency_contact"
                      value={formData.emergency_contact}
                      onChange={handleChange}
                      placeholder="Emergency contact number"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="emergency_contact_name">Emergency Contact Name</label>
                  <input
                    type="text"
                    id="emergency_contact_name"
                    name="emergency_contact_name"
                    value={formData.emergency_contact_name}
                    onChange={handleChange}
                    placeholder="Name of emergency contact person"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="address">Address</label>
                  <textarea
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Your home address"
                    rows="2"
                  ></textarea>
                </div>

                <div className="form-group">
                  <label htmlFor="allergies">Known Allergies</label>
                  <textarea
                    id="allergies"
                    name="allergies"
                    value={formData.allergies}
                    onChange={handleChange}
                    placeholder="List any known allergies..."
                    rows="2"
                  ></textarea>
                </div>

                <div className="form-group">
                  <label htmlFor="chronic_conditions">Chronic Conditions</label>
                  <textarea
                    id="chronic_conditions"
                    name="chronic_conditions"
                    value={formData.chronic_conditions}
                    onChange={handleChange}
                    placeholder="List any chronic conditions..."
                    rows="2"
                  ></textarea>
                </div>

                <div className="form-actions">
                  {profile && (
                    <button 
                      type="button" 
                      className="btn btn-secondary"
                      onClick={() => setIsEditing(false)}
                    >
                      Cancel
                    </button>
                  )}
                  <button 
                    type="submit" 
                    className="btn btn-primary"
                    disabled={submitting}
                  >
                    {submitting ? 'Saving...' : (profile ? 'Update Profile' : 'Create Profile')}
                  </button>
                </div>
              </form>
            ) : profile ? (
              <div className="profile-details">
                <div className="detail-section">
                  <h3>Personal Information</h3>
                  <div className="details-grid">
                    <div className="detail-item">
                      <span className="label">Date of Birth</span>
                      <span className="value">
                        {new Date(profile.date_of_birth).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Gender</span>
                      <span className="value">{profile.gender}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Blood Group</span>
                      <span className="value">{profile.blood_group || 'Not specified'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Address</span>
                      <span className="value">{profile.address || 'Not specified'}</span>
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>Emergency Contact</h3>
                  <div className="details-grid">
                    <div className="detail-item">
                      <span className="label">Contact Name</span>
                      <span className="value">{profile.emergency_contact_name || 'Not specified'}</span>
                    </div>
                    <div className="detail-item">
                      <span className="label">Contact Number</span>
                      <span className="value">{profile.emergency_contact || 'Not specified'}</span>
                    </div>
                  </div>
                </div>

                <div className="detail-section">
                  <h3>Medical Information</h3>
                  <div className="details-grid">
                    <div className="detail-item full-width">
                      <span className="label">Known Allergies</span>
                      <span className="value">{profile.allergies || 'None specified'}</span>
                    </div>
                    <div className="detail-item full-width">
                      <span className="label">Chronic Conditions</span>
                      <span className="value">{profile.chronic_conditions || 'None specified'}</span>
                    </div>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {profile && (
            <div className="profile-sidebar">
              <div className="profile-card quick-links">
                <h3>Quick Actions</h3>
                <div className="action-list">
                  <button 
                    className="action-item"
                    onClick={() => navigate('/book-appointment')}
                  >
                    <span className="icon">📅</span>
                    <span>Book Appointment</span>
                  </button>
                  <button 
                    className="action-item"
                    onClick={() => navigate('/appointments')}
                  >
                    <span className="icon">📋</span>
                    <span>View Appointments</span>
                  </button>
                  <button 
                    className="action-item"
                    onClick={() => navigate('/medical-records')}
                  >
                    <span className="icon">📄</span>
                    <span>Medical Records</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default PatientProfile;


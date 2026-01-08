import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { doctorsAPI, departmentsAPI } from '../services/api';
import './Doctors.css';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams, setSearchParams] = useSearchParams();
  
  const [filters, setFilters] = useState({
    department_id: searchParams.get('department') || '',
    specialization: '',
    available: 'true'
  });

  useEffect(() => {
    fetchDepartments();
  }, []);

  useEffect(() => {
    fetchDoctors();
  }, [filters]);

  const fetchDepartments = async () => {
    try {
      const response = await departmentsAPI.getAll();
      setDepartments(response.data.departments);
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const response = await doctorsAPI.getAll(filters);
      setDoctors(response.data.doctors);
    } catch (error) {
      console.error('Error fetching doctors:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
    if (name === 'department_id') {
      if (value) {
        setSearchParams({ department: value });
      } else {
        setSearchParams({});
      }
    }
  };

  return (
    <div className="page-container">
      <div className="doctors-page">
        <div className="page-header">
          <h1 className="page-title">Our Doctors</h1>
          <p className="page-subtitle">
            Find and book appointments with our experienced healthcare professionals
          </p>
        </div>

        <div className="filters-section">
          <div className="filters-card">
            <div className="filter-group">
              <label>Department</label>
              <select 
                name="department_id" 
                value={filters.department_id}
                onChange={handleFilterChange}
              >
                <option value="">All Departments</option>
                {departments.map(dept => (
                  <option key={dept.id} value={dept.id}>{dept.name}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label>Specialization</label>
              <input
                type="text"
                name="specialization"
                value={filters.specialization}
                onChange={handleFilterChange}
                placeholder="Search by specialization..."
              />
            </div>

            <div className="filter-group">
              <label>Availability</label>
              <select 
                name="available" 
                value={filters.available}
                onChange={handleFilterChange}
              >
                <option value="true">Available Only</option>
                <option value="">All Doctors</option>
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">Loading doctors...</div>
        ) : (
          <div className="doctors-grid">
            {doctors.map(doctor => (
              <div key={doctor.id} className="doctor-card">
                <div className="doctor-avatar">
                  {doctor.username.charAt(0).toUpperCase()}
                </div>
                <div className="doctor-info">
                  <h3>Dr. {doctor.username}</h3>
                  <p className="specialization">{doctor.specialization}</p>
                  <p className="department">{doctor.department_name}</p>
                  
                  <div className="doctor-details">
                    <span className="detail">
                      <strong>{doctor.experience_years}</strong> Years Exp.
                    </span>
                    <span className="detail">
                      <strong>${doctor.consultation_fee}</strong> Fee
                    </span>
                  </div>

                  <div className="doctor-meta">
                    <span className={`availability ${doctor.is_available ? 'available' : 'unavailable'}`}>
                      {doctor.is_available ? '● Available' : '○ Unavailable'}
                    </span>
                    <span className="qualification">{doctor.qualification}</span>
                  </div>
                </div>
                
                <div className="doctor-actions">
                  <Link to={`/doctors/${doctor.id}`} className="btn btn-secondary btn-sm">
                    View Profile
                  </Link>
                  {doctor.is_available && (
                    <Link to={`/book-appointment?doctor=${doctor.id}`} className="btn btn-primary btn-sm">
                      Book Now
                    </Link>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && doctors.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">👨‍⚕️</div>
            <h3>No Doctors Found</h3>
            <p>Try adjusting your filters to find available doctors.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Doctors;


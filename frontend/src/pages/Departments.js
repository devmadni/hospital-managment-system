import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { departmentsAPI } from '../services/api';
import './Departments.css';

const Departments = () => {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await departmentsAPI.getAll();
      setDepartments(response.data.departments);
    } catch (error) {
      console.error('Error fetching departments:', error);
    } finally {
      setLoading(false);
    }
  };

  const departmentIcons = {
    'Cardiology': '❤️',
    'Neurology': '🧠',
    'Orthopedics': '🦴',
    'Pediatrics': '👶',
    'Dermatology': '🩺',
    'Ophthalmology': '👁️',
    'ENT': '👂',
    'General Medicine': '💊',
    'Gynecology': '🤰',
    'Psychiatry': '🧘'
  };

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  return (
    <div className="page-container">
      <div className="departments-page">
        <div className="page-header">
          <h1 className="page-title">Our Departments</h1>
          <p className="page-subtitle">
            Explore our specialized medical departments with expert healthcare professionals
          </p>
        </div>

        <div className="departments-grid">
          {departments.map(department => (
            <div key={department.id} className="department-card">
              <div className="department-icon">
                {departmentIcons[department.name] || '🏥'}
              </div>
              <h3>{department.name}</h3>
              <p className="department-description">{department.description}</p>
              <div className="department-stats">
                <div className="stat">
                  <span className="stat-value">{department.doctor_count || 0}</span>
                  <span className="stat-label">Doctors</span>
                </div>
                {department.floor_number && (
                  <div className="stat">
                    <span className="stat-value">{department.floor_number}</span>
                    <span className="stat-label">Floor</span>
                  </div>
                )}
              </div>
              <Link 
                to={`/doctors?department=${department.id}`} 
                className="btn btn-secondary btn-sm"
              >
                View Doctors
              </Link>
            </div>
          ))}
        </div>

        {departments.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">🏥</div>
            <h3>No Departments Found</h3>
            <p>Departments will be listed here once added.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Departments;


import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">🏥</span>
          <span className="brand-text">MediCare</span>
        </Link>

        <button className="menu-toggle" onClick={() => setMenuOpen(!menuOpen)}>
          <span></span>
          <span></span>
          <span></span>
        </button>

        <div className={`navbar-menu ${menuOpen ? 'open' : ''}`}>
          <div className="navbar-links">
            <Link 
              to="/departments" 
              className={`nav-link ${isActive('/departments') ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              Departments
            </Link>
            <Link 
              to="/doctors" 
              className={`nav-link ${isActive('/doctors') ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              Doctors
            </Link>
            
            {user && (
              <>
                <Link 
                  to="/dashboard" 
                  className={`nav-link ${isActive('/dashboard') ? 'active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </Link>
                <Link 
                  to="/appointments" 
                  className={`nav-link ${isActive('/appointments') ? 'active' : ''}`}
                  onClick={() => setMenuOpen(false)}
                >
                  Appointments
                </Link>
                {user.role === 'PATIENT' && (
                  <Link 
                    to="/medical-records" 
                    className={`nav-link ${isActive('/medical-records') ? 'active' : ''}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    Medical Records
                  </Link>
                )}
                {user.role === 'ADMIN' && (
                  <Link 
                    to="/admin" 
                    className={`nav-link ${isActive('/admin') ? 'active' : ''}`}
                    onClick={() => setMenuOpen(false)}
                  >
                    Admin Panel
                  </Link>
                )}
              </>
            )}
          </div>

          <div className="navbar-auth">
            {user ? (
              <div className="user-menu">
                <div className="user-info">
                  <span className="user-avatar">
                    {user.username.charAt(0).toUpperCase()}
                  </span>
                  <div className="user-details">
                    <span className="user-name">{user.username}</span>
                    <span className="user-role">{user.role}</span>
                  </div>
                </div>
                <div className="user-dropdown">
                  {user.role === 'PATIENT' && (
                    <Link to="/profile" onClick={() => setMenuOpen(false)}>
                      My Profile
                    </Link>
                  )}
                  <button onClick={handleLogout}>Logout</button>
                </div>
              </div>
            ) : (
              <div className="auth-buttons">
                <Link 
                  to="/login" 
                  className="btn-nav btn-login"
                  onClick={() => setMenuOpen(false)}
                >
                  Login
                </Link>
                <Link 
                  to="/register" 
                  className="btn-nav btn-register"
                  onClick={() => setMenuOpen(false)}
                >
                  Register
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;


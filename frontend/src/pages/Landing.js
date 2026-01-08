import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Landing.css';

const Landing = () => {
  const { user } = useAuth();

  return (
    <div className="landing">
      <div className="landing-hero">
        <div className="hero-content">
          <div className="hero-badge">🏥 Trusted Healthcare Partner</div>
          <h1 className="hero-title">
            Your Health, <br />
            <span className="gradient-text">Our Priority</span>
          </h1>
          <p className="hero-description">
            Experience seamless healthcare management with MediCare. 
            Book appointments, access medical records, and connect with 
            top healthcare professionals - all in one place.
          </p>
          <div className="hero-actions">
            {user ? (
              <Link to="/dashboard" className="btn btn-primary btn-lg">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/register" className="btn btn-primary btn-lg">
                  Get Started Free
                </Link>
                <Link to="/doctors" className="btn btn-secondary btn-lg">
                  Browse Doctors
                </Link>
              </>
            )}
          </div>
          <div className="hero-stats">
            <div className="stat-item">
              <span className="stat-number">500+</span>
              <span className="stat-label">Expert Doctors</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">10k+</span>
              <span className="stat-label">Happy Patients</span>
            </div>
            <div className="stat-divider"></div>
            <div className="stat-item">
              <span className="stat-number">24/7</span>
              <span className="stat-label">Support</span>
            </div>
          </div>
        </div>
        <div className="hero-visual">
          <div className="visual-card main-card">
            <div className="card-icon">👨‍⚕️</div>
            <h3>Expert Care</h3>
            <p>Board-certified physicians</p>
          </div>
          <div className="visual-card floating-card card-1">
            <span className="mini-icon">📅</span>
            <span>Easy Booking</span>
          </div>
          <div className="visual-card floating-card card-2">
            <span className="mini-icon">📋</span>
            <span>Digital Records</span>
          </div>
          <div className="visual-card floating-card card-3">
            <span className="mini-icon">💊</span>
            <span>E-Prescriptions</span>
          </div>
        </div>
      </div>

      <section className="features-section">
        <div className="section-header">
          <h2>Why Choose MediCare?</h2>
          <p>Everything you need for complete healthcare management</p>
        </div>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">📅</div>
            <h3>Easy Appointment Booking</h3>
            <p>Book appointments with your preferred doctors in just a few clicks. Choose time slots that work for you.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">👨‍⚕️</div>
            <h3>Expert Doctors</h3>
            <p>Access a network of highly qualified and experienced healthcare professionals across all specializations.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📋</div>
            <h3>Medical Records</h3>
            <p>Keep all your medical history, prescriptions, and reports in one secure, easily accessible place.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🔒</div>
            <h3>Secure & Private</h3>
            <p>Your health data is protected with enterprise-grade security. We prioritize your privacy.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💊</div>
            <h3>E-Prescriptions</h3>
            <p>Receive digital prescriptions that you can access anytime. No more lost paper prescriptions.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🏥</div>
            <h3>Multiple Departments</h3>
            <p>From cardiology to pediatrics, find specialists in every medical field under one roof.</p>
          </div>
        </div>
      </section>

      <section className="cta-section">
        <div className="cta-content">
          <h2>Ready to Take Control of Your Health?</h2>
          <p>Join thousands of patients who trust MediCare for their healthcare needs.</p>
          {!user && (
            <Link to="/register" className="btn btn-primary btn-lg">
              Create Free Account
            </Link>
          )}
        </div>
      </section>

      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="brand-icon">🏥</span>
            <span className="brand-text">MediCare</span>
          </div>
          <p className="footer-text">
            © 2024 MediCare Hospital Management System. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Landing;


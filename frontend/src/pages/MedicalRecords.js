import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { medicalRecordsAPI, prescriptionsAPI } from '../services/api';
import './MedicalRecords.css';

const MedicalRecords = () => {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('records');
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [recordsRes, prescriptionsRes] = await Promise.all([
        medicalRecordsAPI.getMy(),
        prescriptionsAPI.getMy()
      ]);
      setRecords(recordsRes.data.medical_records);
      setPrescriptions(prescriptionsRes.data.prescriptions);
    } catch (error) {
      console.error('Error fetching medical data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading-screen">Loading...</div>;
  }

  return (
    <div className="page-container">
      <div className="medical-records-page">
        <div className="page-header">
          <h1 className="page-title">Medical Records</h1>
          <p className="page-subtitle">View your medical history and prescriptions</p>
        </div>

        <div className="tabs">
          <button 
            className={`tab ${activeTab === 'records' ? 'active' : ''}`}
            onClick={() => setActiveTab('records')}
          >
            📋 Medical Records ({records.length})
          </button>
          <button 
            className={`tab ${activeTab === 'prescriptions' ? 'active' : ''}`}
            onClick={() => setActiveTab('prescriptions')}
          >
            💊 Prescriptions ({prescriptions.length})
          </button>
        </div>

        {activeTab === 'records' && (
          <div className="records-section">
            {records.length > 0 ? (
              <div className="records-list">
                {records.map(record => (
                  <div 
                    key={record.id} 
                    className={`record-card ${selectedRecord?.id === record.id ? 'expanded' : ''}`}
                    onClick={() => setSelectedRecord(selectedRecord?.id === record.id ? null : record)}
                  >
                    <div className="record-header">
                      <div className="record-date">
                        <span className="day">{new Date(record.record_date).getDate()}</span>
                        <span className="month">
                          {new Date(record.record_date).toLocaleString('default', { month: 'short', year: 'numeric' })}
                        </span>
                      </div>
                      <div className="record-info">
                        <h3>Dr. {record.doctor_name}</h3>
                        <p className="specialization">{record.specialization}</p>
                      </div>
                      <span className="expand-icon">{selectedRecord?.id === record.id ? '▼' : '▶'}</span>
                    </div>

                    {selectedRecord?.id === record.id && (
                      <div className="record-details">
                        <div className="detail-section">
                          <h4>Diagnosis</h4>
                          <p>{record.diagnosis}</p>
                        </div>

                        {record.treatment && (
                          <div className="detail-section">
                            <h4>Treatment</h4>
                            <p>{record.treatment}</p>
                          </div>
                        )}

                        {record.notes && (
                          <div className="detail-section">
                            <h4>Doctor's Notes</h4>
                            <p>{record.notes}</p>
                          </div>
                        )}

                        {record.vital_signs && (
                          <div className="detail-section">
                            <h4>Vital Signs</h4>
                            <div className="vitals-grid">
                              {Object.entries(JSON.parse(record.vital_signs)).map(([key, value]) => (
                                <div key={key} className="vital-item">
                                  <span className="vital-label">{key}</span>
                                  <span className="vital-value">{value}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">📋</div>
                <h3>No Medical Records</h3>
                <p>Your medical records will appear here after your doctor visits.</p>
              </div>
            )}
          </div>
        )}

        {activeTab === 'prescriptions' && (
          <div className="prescriptions-section">
            {prescriptions.length > 0 ? (
              <div className="prescriptions-list">
                {prescriptions.map(prescription => (
                  <div key={prescription.id} className="prescription-card">
                    <div className="prescription-header">
                      <div className="medicine-info">
                        <h3>💊 {prescription.medicine_name}</h3>
                        <p className="doctor">Prescribed by Dr. {prescription.doctor_name}</p>
                      </div>
                      <span className={`badge ${prescription.is_active ? 'badge-success' : 'badge-danger'}`}>
                        {prescription.is_active ? 'Active' : 'Completed'}
                      </span>
                    </div>

                    <div className="prescription-details">
                      <div className="detail-item">
                        <span className="label">Dosage</span>
                        <span className="value">{prescription.dosage}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Frequency</span>
                        <span className="value">{prescription.frequency}</span>
                      </div>
                      <div className="detail-item">
                        <span className="label">Duration</span>
                        <span className="value">{prescription.duration}</span>
                      </div>
                    </div>

                    {prescription.instructions && (
                      <div className="instructions">
                        <strong>Instructions:</strong> {prescription.instructions}
                      </div>
                    )}

                    <div className="prescription-footer">
                      <span className="date">
                        Prescribed on {new Date(prescription.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-state-icon">💊</div>
                <h3>No Prescriptions</h3>
                <p>Your prescriptions will appear here after your doctor visits.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicalRecords;


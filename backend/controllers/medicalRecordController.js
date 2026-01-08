const pool = require('../config/database');

const getAllMedicalRecords = async (req, res) => {
  try {
    const { patient_id, doctor_id, date_from, date_to } = req.query;
    
    let query = `
      SELECT mr.*, 
             pu.username as patient_name,
             du.username as doctor_name, d.specialization
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON mr.doctor_id = d.id
      JOIN users du ON d.user_id = du.id
      WHERE 1=1
    `;
    const params = [];

    if (patient_id) {
      query += ' AND mr.patient_id = ?';
      params.push(patient_id);
    }

    if (doctor_id) {
      query += ' AND mr.doctor_id = ?';
      params.push(doctor_id);
    }

    if (date_from) {
      query += ' AND mr.record_date >= ?';
      params.push(date_from);
    }

    if (date_to) {
      query += ' AND mr.record_date <= ?';
      params.push(date_to);
    }

    query += ' ORDER BY mr.record_date DESC';

    const [records] = await pool.execute(query, params);

    res.json({ medical_records: records });
  } catch (error) {
    console.error('Get medical records error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getMedicalRecordById = async (req, res) => {
  try {
    const { id } = req.params;

    const [records] = await pool.execute(`
      SELECT mr.*, 
             pu.username as patient_name, p.blood_group, p.allergies,
             du.username as doctor_name, d.specialization
      FROM medical_records mr
      JOIN patients p ON mr.patient_id = p.id
      JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON mr.doctor_id = d.id
      JOIN users du ON d.user_id = du.id
      WHERE mr.id = ?
    `, [id]);

    if (records.length === 0) {
      return res.status(404).json({ error: 'Medical record not found' });
    }

    // Get associated prescriptions
    const [prescriptions] = await pool.execute(
      'SELECT * FROM prescriptions WHERE medical_record_id = ?',
      [id]
    );

    res.json({ 
      medical_record: records[0],
      prescriptions 
    });
  } catch (error) {
    console.error('Get medical record error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const createMedicalRecord = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      patient_id, appointment_id, diagnosis, treatment, 
      notes, vital_signs, record_date 
    } = req.body;

    // Get doctor profile
    const [doctors] = await pool.execute(
      'SELECT id FROM doctors WHERE user_id = ?',
      [userId]
    );

    if (doctors.length === 0) {
      return res.status(403).json({ error: 'Only doctors can create medical records' });
    }

    const doctor_id = doctors[0].id;

    // Verify patient exists
    const [patients] = await pool.execute(
      'SELECT id FROM patients WHERE id = ?',
      [patient_id]
    );

    if (patients.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    const [result] = await pool.execute(`
      INSERT INTO medical_records (patient_id, doctor_id, appointment_id, diagnosis, 
                                   treatment, notes, vital_signs, record_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      patient_id, doctor_id, appointment_id || null, diagnosis,
      treatment || null, notes || null, 
      vital_signs ? JSON.stringify(vital_signs) : null,
      record_date
    ]);

    // If appointment provided, mark it as completed
    if (appointment_id) {
      await pool.execute(
        'UPDATE appointments SET status = ? WHERE id = ?',
        ['COMPLETED', appointment_id]
      );
    }

    res.status(201).json({
      message: 'Medical record created successfully',
      medical_record: {
        id: result.insertId,
        patient_id,
        doctor_id,
        diagnosis,
        record_date
      }
    });
  } catch (error) {
    console.error('Create medical record error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateMedicalRecord = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { diagnosis, treatment, notes, vital_signs } = req.body;

    // Get doctor profile
    const [doctors] = await pool.execute(
      'SELECT id FROM doctors WHERE user_id = ?',
      [userId]
    );

    if (doctors.length === 0) {
      return res.status(403).json({ error: 'Only doctors can update medical records' });
    }

    const [existing] = await pool.execute(
      'SELECT * FROM medical_records WHERE id = ? AND doctor_id = ?',
      [id, doctors[0].id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Medical record not found or not authorized' });
    }

    await pool.execute(`
      UPDATE medical_records 
      SET diagnosis = ?, treatment = ?, notes = ?, vital_signs = ?
      WHERE id = ?
    `, [
      diagnosis || existing[0].diagnosis,
      treatment !== undefined ? treatment : existing[0].treatment,
      notes !== undefined ? notes : existing[0].notes,
      vital_signs ? JSON.stringify(vital_signs) : existing[0].vital_signs,
      id
    ]);

    res.json({ message: 'Medical record updated successfully' });
  } catch (error) {
    console.error('Update medical record error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getMyMedicalRecords = async (req, res) => {
  try {
    const userId = req.user.id;

    // Get patient profile
    const [patients] = await pool.execute(
      'SELECT id FROM patients WHERE user_id = ?',
      [userId]
    );

    if (patients.length === 0) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    const [records] = await pool.execute(`
      SELECT mr.*, 
             du.username as doctor_name, d.specialization
      FROM medical_records mr
      JOIN doctors d ON mr.doctor_id = d.id
      JOIN users du ON d.user_id = du.id
      WHERE mr.patient_id = ?
      ORDER BY mr.record_date DESC
    `, [patients[0].id]);

    res.json({ medical_records: records });
  } catch (error) {
    console.error('Get my medical records error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getAllMedicalRecords,
  getMedicalRecordById,
  createMedicalRecord,
  updateMedicalRecord,
  getMyMedicalRecords
};


const pool = require('../config/database');

const getAllPrescriptions = async (req, res) => {
  try {
    const { patient_id, doctor_id, active } = req.query;
    
    let query = `
      SELECT pr.*, 
             pu.username as patient_name,
             du.username as doctor_name
      FROM prescriptions pr
      JOIN patients p ON pr.patient_id = p.id
      JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON pr.doctor_id = d.id
      JOIN users du ON d.user_id = du.id
      WHERE 1=1
    `;
    const params = [];

    if (patient_id) {
      query += ' AND pr.patient_id = ?';
      params.push(patient_id);
    }

    if (doctor_id) {
      query += ' AND pr.doctor_id = ?';
      params.push(doctor_id);
    }

    if (active === 'true') {
      query += ' AND pr.is_active = TRUE';
    }

    query += ' ORDER BY pr.created_at DESC';

    const [prescriptions] = await pool.execute(query, params);

    res.json({ prescriptions });
  } catch (error) {
    console.error('Get prescriptions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getPrescriptionById = async (req, res) => {
  try {
    const { id } = req.params;

    const [prescriptions] = await pool.execute(`
      SELECT pr.*, 
             pu.username as patient_name,
             du.username as doctor_name, d.specialization,
             mr.diagnosis
      FROM prescriptions pr
      JOIN patients p ON pr.patient_id = p.id
      JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON pr.doctor_id = d.id
      JOIN users du ON d.user_id = du.id
      JOIN medical_records mr ON pr.medical_record_id = mr.id
      WHERE pr.id = ?
    `, [id]);

    if (prescriptions.length === 0) {
      return res.status(404).json({ error: 'Prescription not found' });
    }

    res.json({ prescription: prescriptions[0] });
  } catch (error) {
    console.error('Get prescription error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const createPrescription = async (req, res) => {
  try {
    const userId = req.user.id;
    const { 
      medical_record_id, patient_id, medicine_name, 
      dosage, frequency, duration, instructions 
    } = req.body;

    // Get doctor profile
    const [doctors] = await pool.execute(
      'SELECT id FROM doctors WHERE user_id = ?',
      [userId]
    );

    if (doctors.length === 0) {
      return res.status(403).json({ error: 'Only doctors can create prescriptions' });
    }

    const doctor_id = doctors[0].id;

    // Verify medical record exists and belongs to this doctor
    const [records] = await pool.execute(
      'SELECT id, patient_id FROM medical_records WHERE id = ?',
      [medical_record_id]
    );

    if (records.length === 0) {
      return res.status(404).json({ error: 'Medical record not found' });
    }

    const actual_patient_id = patient_id || records[0].patient_id;

    const [result] = await pool.execute(`
      INSERT INTO prescriptions (medical_record_id, patient_id, doctor_id, 
                                 medicine_name, dosage, frequency, duration, instructions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      medical_record_id, actual_patient_id, doctor_id,
      medicine_name, dosage, frequency, duration, instructions || null
    ]);

    res.status(201).json({
      message: 'Prescription created successfully',
      prescription: {
        id: result.insertId,
        medical_record_id,
        patient_id: actual_patient_id,
        doctor_id,
        medicine_name,
        dosage,
        frequency,
        duration
      }
    });
  } catch (error) {
    console.error('Create prescription error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updatePrescription = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;
    const { dosage, frequency, duration, instructions, is_active } = req.body;

    // Get doctor profile
    const [doctors] = await pool.execute(
      'SELECT id FROM doctors WHERE user_id = ?',
      [userId]
    );

    if (doctors.length === 0) {
      return res.status(403).json({ error: 'Only doctors can update prescriptions' });
    }

    const [existing] = await pool.execute(
      'SELECT * FROM prescriptions WHERE id = ? AND doctor_id = ?',
      [id, doctors[0].id]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Prescription not found or not authorized' });
    }

    await pool.execute(`
      UPDATE prescriptions 
      SET dosage = ?, frequency = ?, duration = ?, instructions = ?, is_active = ?
      WHERE id = ?
    `, [
      dosage || existing[0].dosage,
      frequency || existing[0].frequency,
      duration || existing[0].duration,
      instructions !== undefined ? instructions : existing[0].instructions,
      is_active !== undefined ? is_active : existing[0].is_active,
      id
    ]);

    res.json({ message: 'Prescription updated successfully' });
  } catch (error) {
    console.error('Update prescription error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const deletePrescription = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Get doctor profile
    const [doctors] = await pool.execute(
      'SELECT id FROM doctors WHERE user_id = ?',
      [userId]
    );

    if (doctors.length === 0 && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Only doctors or admins can delete prescriptions' });
    }

    const doctorId = doctors.length > 0 ? doctors[0].id : null;

    // For doctors, check ownership
    if (req.user.role === 'DOCTOR') {
      const [existing] = await pool.execute(
        'SELECT id FROM prescriptions WHERE id = ? AND doctor_id = ?',
        [id, doctorId]
      );

      if (existing.length === 0) {
        return res.status(404).json({ error: 'Prescription not found or not authorized' });
      }
    }

    await pool.execute('DELETE FROM prescriptions WHERE id = ?', [id]);

    res.json({ message: 'Prescription deleted successfully' });
  } catch (error) {
    console.error('Delete prescription error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getMyPrescriptions = async (req, res) => {
  try {
    const userId = req.user.id;
    const { active } = req.query;

    // Get patient profile
    const [patients] = await pool.execute(
      'SELECT id FROM patients WHERE user_id = ?',
      [userId]
    );

    if (patients.length === 0) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    let query = `
      SELECT pr.*, 
             du.username as doctor_name, d.specialization
      FROM prescriptions pr
      JOIN doctors d ON pr.doctor_id = d.id
      JOIN users du ON d.user_id = du.id
      WHERE pr.patient_id = ?
    `;
    const params = [patients[0].id];

    if (active === 'true') {
      query += ' AND pr.is_active = TRUE';
    }

    query += ' ORDER BY pr.created_at DESC';

    const [prescriptions] = await pool.execute(query, params);

    res.json({ prescriptions });
  } catch (error) {
    console.error('Get my prescriptions error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getAllPrescriptions,
  getPrescriptionById,
  createPrescription,
  updatePrescription,
  deletePrescription,
  getMyPrescriptions
};


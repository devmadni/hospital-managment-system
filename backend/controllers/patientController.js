const pool = require('../config/database');

const getAllPatients = async (req, res) => {
  try {
    const { search, blood_group } = req.query;
    
    let query = `
      SELECT p.*, u.username, u.email, u.phone
      FROM patients p
      JOIN users u ON p.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (u.username LIKE ? OR u.email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    if (blood_group) {
      query += ' AND p.blood_group = ?';
      params.push(blood_group);
    }

    query += ' ORDER BY u.username';

    const [patients] = await pool.execute(query, params);

    res.json({ patients });
  } catch (error) {
    console.error('Get patients error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getPatientById = async (req, res) => {
  try {
    const { id } = req.params;

    const [patients] = await pool.execute(`
      SELECT p.*, u.username, u.email, u.phone
      FROM patients p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
    `, [id]);

    if (patients.length === 0) {
      return res.status(404).json({ error: 'Patient not found' });
    }

    res.json({ patient: patients[0] });
  } catch (error) {
    console.error('Get patient error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const createPatientProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      date_of_birth, gender, blood_group, address,
      emergency_contact, emergency_contact_name, allergies, chronic_conditions
    } = req.body;

    // Check if profile already exists
    const [existing] = await pool.execute(
      'SELECT id FROM patients WHERE user_id = ?',
      [userId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'Patient profile already exists' });
    }

    const [result] = await pool.execute(`
      INSERT INTO patients (user_id, date_of_birth, gender, blood_group, address,
                           emergency_contact, emergency_contact_name, allergies, chronic_conditions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      userId, date_of_birth, gender, blood_group || null, address || null,
      emergency_contact || null, emergency_contact_name || null, 
      allergies || null, chronic_conditions || null
    ]);

    res.status(201).json({
      message: 'Patient profile created successfully',
      patient: {
        id: result.insertId,
        user_id: userId,
        date_of_birth,
        gender,
        blood_group
      }
    });
  } catch (error) {
    console.error('Create patient profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updatePatientProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const {
      date_of_birth, gender, blood_group, address,
      emergency_contact, emergency_contact_name, allergies, chronic_conditions
    } = req.body;

    const [existing] = await pool.execute(
      'SELECT * FROM patients WHERE user_id = ?',
      [userId]
    );

    if (existing.length === 0) {
      return res.status(404).json({ error: 'Patient profile not found' });
    }

    await pool.execute(`
      UPDATE patients 
      SET date_of_birth = ?, gender = ?, blood_group = ?, address = ?,
          emergency_contact = ?, emergency_contact_name = ?, allergies = ?, chronic_conditions = ?
      WHERE user_id = ?
    `, [
      date_of_birth || existing[0].date_of_birth,
      gender || existing[0].gender,
      blood_group !== undefined ? blood_group : existing[0].blood_group,
      address !== undefined ? address : existing[0].address,
      emergency_contact !== undefined ? emergency_contact : existing[0].emergency_contact,
      emergency_contact_name !== undefined ? emergency_contact_name : existing[0].emergency_contact_name,
      allergies !== undefined ? allergies : existing[0].allergies,
      chronic_conditions !== undefined ? chronic_conditions : existing[0].chronic_conditions,
      userId
    ]);

    res.json({ message: 'Patient profile updated successfully' });
  } catch (error) {
    console.error('Update patient profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getPatientMedicalHistory = async (req, res) => {
  try {
    const { id } = req.params;

    // Get medical records
    const [records] = await pool.execute(`
      SELECT mr.*, u.username as doctor_name, d.specialization
      FROM medical_records mr
      JOIN doctors d ON mr.doctor_id = d.id
      JOIN users u ON d.user_id = u.id
      WHERE mr.patient_id = ?
      ORDER BY mr.record_date DESC
    `, [id]);

    // Get prescriptions
    const [prescriptions] = await pool.execute(`
      SELECT pr.*, u.username as doctor_name
      FROM prescriptions pr
      JOIN doctors d ON pr.doctor_id = d.id
      JOIN users u ON d.user_id = u.id
      WHERE pr.patient_id = ?
      ORDER BY pr.created_at DESC
    `, [id]);

    res.json({ 
      medical_records: records,
      prescriptions 
    });
  } catch (error) {
    console.error('Get patient medical history error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getMyProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const [patients] = await pool.execute(`
      SELECT p.*, u.username, u.email, u.phone
      FROM patients p
      JOIN users u ON p.user_id = u.id
      WHERE p.user_id = ?
    `, [userId]);

    if (patients.length === 0) {
      return res.status(404).json({ error: 'Patient profile not found. Please complete your profile.' });
    }

    res.json({ patient: patients[0] });
  } catch (error) {
    console.error('Get my profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getAllPatients,
  getPatientById,
  createPatientProfile,
  updatePatientProfile,
  getPatientMedicalHistory,
  getMyProfile
};


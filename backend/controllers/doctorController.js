const pool = require('../config/database');
const bcrypt = require('bcryptjs');

const getAllDoctors = async (req, res) => {
  try {
    const { department_id, specialization, available } = req.query;
    
    let query = `
      SELECT d.*, u.username, u.email, u.phone, dept.name as department_name
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      JOIN departments dept ON d.department_id = dept.id
      WHERE 1=1
    `;
    const params = [];

    if (department_id) {
      query += ' AND d.department_id = ?';
      params.push(department_id);
    }

    if (specialization) {
      query += ' AND d.specialization LIKE ?';
      params.push(`%${specialization}%`);
    }

    if (available === 'true') {
      query += ' AND d.is_available = TRUE';
    }

    query += ' ORDER BY u.username';

    const [doctors] = await pool.execute(query, params);

    res.json({ doctors });
  } catch (error) {
    console.error('Get doctors error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getDoctorById = async (req, res) => {
  try {
    const { id } = req.params;

    const [doctors] = await pool.execute(`
      SELECT d.*, u.username, u.email, u.phone, dept.name as department_name
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      JOIN departments dept ON d.department_id = dept.id
      WHERE d.id = ?
    `, [id]);

    if (doctors.length === 0) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    res.json({ doctor: doctors[0] });
  } catch (error) {
    console.error('Get doctor error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const createDoctor = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const { 
      username, email, password, phone,
      department_id, specialization, qualification, 
      license_number, experience_years, consultation_fee, bio 
    } = req.body;

    // Check if user already exists
    const [existingUsers] = await connection.execute(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email, username]
    );

    if (existingUsers.length > 0) {
      await connection.rollback();
      return res.status(400).json({ error: 'User with this email or username already exists' });
    }

    // Check license number
    const [existingLicense] = await connection.execute(
      'SELECT id FROM doctors WHERE license_number = ?',
      [license_number]
    );

    if (existingLicense.length > 0) {
      await connection.rollback();
      return res.status(400).json({ error: 'Doctor with this license number already exists' });
    }

    // Create user
    const hashedPassword = await bcrypt.hash(password, 10);
    const [userResult] = await connection.execute(
      'INSERT INTO users (username, email, password, role, phone) VALUES (?, ?, ?, ?, ?)',
      [username, email, hashedPassword, 'DOCTOR', phone || null]
    );

    // Create doctor profile
    const [doctorResult] = await connection.execute(`
      INSERT INTO doctors (user_id, department_id, specialization, qualification, 
                          license_number, experience_years, consultation_fee, bio)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      userResult.insertId, department_id, specialization, qualification,
      license_number, experience_years || 0, consultation_fee || 0, bio || null
    ]);

    await connection.commit();

    res.status(201).json({
      message: 'Doctor created successfully',
      doctor: {
        id: doctorResult.insertId,
        user_id: userResult.insertId,
        username,
        email,
        department_id,
        specialization,
        qualification,
        license_number
      }
    });
  } catch (error) {
    await connection.rollback();
    console.error('Create doctor error:', error);
    res.status(500).json({ error: 'Server error' });
  } finally {
    connection.release();
  }
};

const updateDoctor = async (req, res) => {
  try {
    const { id } = req.params;
    const { 
      department_id, specialization, qualification,
      experience_years, consultation_fee, bio, is_available 
    } = req.body;

    const [existing] = await pool.execute('SELECT * FROM doctors WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    await pool.execute(`
      UPDATE doctors 
      SET department_id = ?, specialization = ?, qualification = ?,
          experience_years = ?, consultation_fee = ?, bio = ?, is_available = ?
      WHERE id = ?
    `, [
      department_id || existing[0].department_id,
      specialization || existing[0].specialization,
      qualification || existing[0].qualification,
      experience_years !== undefined ? experience_years : existing[0].experience_years,
      consultation_fee !== undefined ? consultation_fee : existing[0].consultation_fee,
      bio !== undefined ? bio : existing[0].bio,
      is_available !== undefined ? is_available : existing[0].is_available,
      id
    ]);

    res.json({ message: 'Doctor updated successfully' });
  } catch (error) {
    console.error('Update doctor error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteDoctor = async (req, res) => {
  try {
    const { id } = req.params;

    const [doctor] = await pool.execute('SELECT user_id FROM doctors WHERE id = ?', [id]);
    if (doctor.length === 0) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    // Delete user (will cascade to doctor due to foreign key)
    await pool.execute('DELETE FROM users WHERE id = ?', [doctor[0].user_id]);

    res.json({ message: 'Doctor deleted successfully' });
  } catch (error) {
    console.error('Delete doctor error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getDoctorSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const { date } = req.query;

    let query = `
      SELECT a.*, p.id as patient_profile_id, u.username as patient_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users u ON p.user_id = u.id
      WHERE a.doctor_id = ?
    `;
    const params = [id];

    if (date) {
      query += ' AND a.appointment_date = ?';
      params.push(date);
    } else {
      query += ' AND a.appointment_date >= CURDATE()';
    }

    query += ' ORDER BY a.appointment_date, a.appointment_time';

    const [appointments] = await pool.execute(query, params);

    res.json({ appointments });
  } catch (error) {
    console.error('Get doctor schedule error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getDoctorSchedule
};


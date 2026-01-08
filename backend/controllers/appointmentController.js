const pool = require('../config/database');

const getAllAppointments = async (req, res) => {
  try {
    const { status, date, doctor_id, patient_id } = req.query;
    
    let query = `
      SELECT a.*, 
             pu.username as patient_name, p.id as patient_profile_id,
             du.username as doctor_name, d.specialization,
             dept.name as department_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users du ON d.user_id = du.id
      JOIN departments dept ON d.department_id = dept.id
      WHERE 1=1
    `;
    const params = [];

    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }

    if (date) {
      query += ' AND a.appointment_date = ?';
      params.push(date);
    }

    if (doctor_id) {
      query += ' AND a.doctor_id = ?';
      params.push(doctor_id);
    }

    if (patient_id) {
      query += ' AND a.patient_id = ?';
      params.push(patient_id);
    }

    query += ' ORDER BY a.appointment_date DESC, a.appointment_time';

    const [appointments] = await pool.execute(query, params);

    res.json({ appointments });
  } catch (error) {
    console.error('Get appointments error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getAppointmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const [appointments] = await pool.execute(`
      SELECT a.*, 
             pu.username as patient_name, p.id as patient_profile_id, pu.email as patient_email,
             du.username as doctor_name, d.specialization, du.email as doctor_email,
             dept.name as department_name
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users du ON d.user_id = du.id
      JOIN departments dept ON d.department_id = dept.id
      WHERE a.id = ?
    `, [id]);

    if (appointments.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    res.json({ appointment: appointments[0] });
  } catch (error) {
    console.error('Get appointment error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const createAppointment = async (req, res) => {
  try {
    const userId = req.user.id;
    const { doctor_id, appointment_date, appointment_time, type, symptoms } = req.body;

    // Get patient profile
    const [patients] = await pool.execute(
      'SELECT id FROM patients WHERE user_id = ?',
      [userId]
    );

    if (patients.length === 0) {
      return res.status(400).json({ error: 'Please complete your patient profile first' });
    }

    const patient_id = patients[0].id;

    // Check if doctor exists and is available
    const [doctors] = await pool.execute(
      'SELECT id, is_available FROM doctors WHERE id = ?',
      [doctor_id]
    );

    if (doctors.length === 0) {
      return res.status(404).json({ error: 'Doctor not found' });
    }

    if (!doctors[0].is_available) {
      return res.status(400).json({ error: 'Doctor is not available' });
    }

    // Check for conflicting appointments
    const [conflicts] = await pool.execute(`
      SELECT id FROM appointments 
      WHERE doctor_id = ? AND appointment_date = ? AND appointment_time = ?
      AND status NOT IN ('CANCELLED', 'NO_SHOW')
    `, [doctor_id, appointment_date, appointment_time]);

    if (conflicts.length > 0) {
      return res.status(400).json({ error: 'This time slot is already booked' });
    }

    const [result] = await pool.execute(`
      INSERT INTO appointments (patient_id, doctor_id, appointment_date, appointment_time, type, symptoms)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [patient_id, doctor_id, appointment_date, appointment_time, type || 'CONSULTATION', symptoms || null]);

    res.status(201).json({
      message: 'Appointment booked successfully',
      appointment: {
        id: result.insertId,
        patient_id,
        doctor_id,
        appointment_date,
        appointment_time,
        type: type || 'CONSULTATION',
        status: 'SCHEDULED'
      }
    });
  } catch (error) {
    console.error('Create appointment error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateAppointmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    const validStatuses = ['SCHEDULED', 'CONFIRMED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'NO_SHOW'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const [existing] = await pool.execute('SELECT * FROM appointments WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    await pool.execute(
      'UPDATE appointments SET status = ?, notes = ? WHERE id = ?',
      [status, notes !== undefined ? notes : existing[0].notes, id]
    );

    res.json({ message: 'Appointment status updated successfully' });
  } catch (error) {
    console.error('Update appointment status error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const cancelAppointment = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const [appointments] = await pool.execute(`
      SELECT a.*, p.user_id as patient_user_id
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      WHERE a.id = ?
    `, [id]);

    if (appointments.length === 0) {
      return res.status(404).json({ error: 'Appointment not found' });
    }

    // Check if user is the patient or admin
    if (appointments[0].patient_user_id !== userId && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Not authorized to cancel this appointment' });
    }

    if (['COMPLETED', 'CANCELLED'].includes(appointments[0].status)) {
      return res.status(400).json({ error: 'Cannot cancel this appointment' });
    }

    await pool.execute(
      'UPDATE appointments SET status = ? WHERE id = ?',
      ['CANCELLED', id]
    );

    res.json({ message: 'Appointment cancelled successfully' });
  } catch (error) {
    console.error('Cancel appointment error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getMyAppointments = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;
    const { status } = req.query;

    let query;
    let params = [];

    if (userRole === 'DOCTOR') {
      query = `
        SELECT a.*, 
               pu.username as patient_name, p.id as patient_profile_id,
               p.blood_group, p.allergies
        FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        JOIN users pu ON p.user_id = pu.id
        JOIN doctors d ON a.doctor_id = d.id
        WHERE d.user_id = ?
      `;
      params.push(userId);
    } else {
      query = `
        SELECT a.*, 
               du.username as doctor_name, d.specialization,
               dept.name as department_name
        FROM appointments a
        JOIN doctors d ON a.doctor_id = d.id
        JOIN users du ON d.user_id = du.id
        JOIN departments dept ON d.department_id = dept.id
        JOIN patients p ON a.patient_id = p.id
        WHERE p.user_id = ?
      `;
      params.push(userId);
    }

    if (status) {
      query += ' AND a.status = ?';
      params.push(status);
    }

    query += ' ORDER BY a.appointment_date DESC, a.appointment_time';

    const [appointments] = await pool.execute(query, params);

    res.json({ appointments });
  } catch (error) {
    console.error('Get my appointments error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  getMyAppointments
};


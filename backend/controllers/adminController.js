const pool = require('../config/database');
const bcrypt = require('bcryptjs');

const getDashboardStats = async (req, res) => {
  try {
    // Get total counts
    const [totalPatients] = await pool.execute('SELECT COUNT(*) as count FROM patients');
    const [totalDoctors] = await pool.execute('SELECT COUNT(*) as count FROM doctors');
    const [totalAppointments] = await pool.execute('SELECT COUNT(*) as count FROM appointments');
    const [totalDepartments] = await pool.execute('SELECT COUNT(*) as count FROM departments WHERE is_active = TRUE');

    // Get today's appointments
    const [todayAppointments] = await pool.execute(`
      SELECT COUNT(*) as count FROM appointments 
      WHERE appointment_date = CURDATE()
    `);

    // Get pending appointments
    const [pendingAppointments] = await pool.execute(`
      SELECT COUNT(*) as count FROM appointments 
      WHERE status IN ('SCHEDULED', 'CONFIRMED')
    `);

    // Get recent appointments
    const [recentAppointments] = await pool.execute(`
      SELECT a.*, 
             pu.username as patient_name,
             du.username as doctor_name, d.specialization
      FROM appointments a
      JOIN patients p ON a.patient_id = p.id
      JOIN users pu ON p.user_id = pu.id
      JOIN doctors d ON a.doctor_id = d.id
      JOIN users du ON d.user_id = du.id
      ORDER BY a.created_at DESC
      LIMIT 10
    `);

    // Get appointments by status
    const [appointmentsByStatus] = await pool.execute(`
      SELECT status, COUNT(*) as count 
      FROM appointments 
      GROUP BY status
    `);

    // Get appointments by department
    const [appointmentsByDepartment] = await pool.execute(`
      SELECT dept.name, COUNT(a.id) as count
      FROM departments dept
      LEFT JOIN doctors d ON dept.id = d.department_id
      LEFT JOIN appointments a ON d.id = a.doctor_id
      WHERE dept.is_active = TRUE
      GROUP BY dept.id, dept.name
      ORDER BY count DESC
    `);

    res.json({
      stats: {
        total_patients: totalPatients[0].count,
        total_doctors: totalDoctors[0].count,
        total_appointments: totalAppointments[0].count,
        total_departments: totalDepartments[0].count,
        today_appointments: todayAppointments[0].count,
        pending_appointments: pendingAppointments[0].count
      },
      recent_appointments: recentAppointments,
      appointments_by_status: appointmentsByStatus,
      appointments_by_department: appointmentsByDepartment
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getAllUsers = async (req, res) => {
  try {
    const { role, search } = req.query;

    let query = `
      SELECT id, username, email, role, phone, created_at 
      FROM users 
      WHERE 1=1
    `;
    const params = [];

    if (role) {
      query += ' AND role = ?';
      params.push(role);
    }

    if (search) {
      query += ' AND (username LIKE ? OR email LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY created_at DESC';

    const [users] = await pool.execute(query, params);

    res.json({ users });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const createUser = async (req, res) => {
  try {
    const { username, email, password, role, phone } = req.body;

    // Check if user exists
    const [existing] = await pool.execute(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email, username]
    );

    if (existing.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password, role, phone) VALUES (?, ?, ?, ?, ?)',
      [username, email, hashedPassword, role || 'PATIENT', phone || null]
    );

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: result.insertId,
        username,
        email,
        role: role || 'PATIENT'
      }
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { username, email, role, phone } = req.body;

    const [existing] = await pool.execute('SELECT * FROM users WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    await pool.execute(
      'UPDATE users SET username = ?, email = ?, role = ?, phone = ? WHERE id = ?',
      [
        username || existing[0].username,
        email || existing[0].email,
        role || existing[0].role,
        phone !== undefined ? phone : existing[0].phone,
        id
      ]
    );

    res.json({ message: 'User updated successfully' });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Prevent self-deletion
    if (parseInt(id) === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    await pool.execute('DELETE FROM users WHERE id = ?', [id]);

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getReports = async (req, res) => {
  try {
    const { report_type, date_from, date_to } = req.query;

    let report = {};

    switch (report_type) {
      case 'appointments':
        const [appointmentReport] = await pool.execute(`
          SELECT 
            DATE(appointment_date) as date,
            COUNT(*) as total,
            SUM(CASE WHEN status = 'COMPLETED' THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN status = 'CANCELLED' THEN 1 ELSE 0 END) as cancelled
          FROM appointments
          WHERE appointment_date BETWEEN ? AND ?
          GROUP BY DATE(appointment_date)
          ORDER BY date
        `, [date_from || '2024-01-01', date_to || new Date().toISOString().split('T')[0]]);
        report = appointmentReport;
        break;

      case 'doctors':
        const [doctorReport] = await pool.execute(`
          SELECT 
            du.username as doctor_name,
            d.specialization,
            dept.name as department,
            COUNT(a.id) as total_appointments,
            SUM(CASE WHEN a.status = 'COMPLETED' THEN 1 ELSE 0 END) as completed
          FROM doctors d
          JOIN users du ON d.user_id = du.id
          JOIN departments dept ON d.department_id = dept.id
          LEFT JOIN appointments a ON d.id = a.doctor_id
          GROUP BY d.id, du.username, d.specialization, dept.name
          ORDER BY total_appointments DESC
        `);
        report = doctorReport;
        break;

      case 'departments':
        const [deptReport] = await pool.execute(`
          SELECT 
            dept.name,
            COUNT(DISTINCT d.id) as doctor_count,
            COUNT(DISTINCT a.id) as appointment_count
          FROM departments dept
          LEFT JOIN doctors d ON dept.id = d.department_id
          LEFT JOIN appointments a ON d.id = a.doctor_id
          WHERE dept.is_active = TRUE
          GROUP BY dept.id, dept.name
          ORDER BY appointment_count DESC
        `);
        report = deptReport;
        break;

      default:
        return res.status(400).json({ error: 'Invalid report type' });
    }

    res.json({ report });
  } catch (error) {
    console.error('Get reports error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getDashboardStats,
  getAllUsers,
  createUser,
  updateUser,
  deleteUser,
  getReports
};


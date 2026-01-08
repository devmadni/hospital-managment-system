const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');

const register = async (req, res) => {
  try {
    const { username, email, password, phone, role } = req.body;

    // Check if user exists
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE email = ? OR username = ?',
      [email, username]
    );

    if (existingUsers.length > 0) {
      return res.status(400).json({ error: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Determine role (only admin can create doctors/admins)
    const userRole = role && ['PATIENT', 'DOCTOR'].includes(role) ? role : 'PATIENT';

    // Create user
    const [result] = await pool.execute(
      'INSERT INTO users (username, email, password, role, phone) VALUES (?, ?, ?, ?, ?)',
      [username, email, hashedPassword, userRole, phone || null]
    );

    const token = jwt.sign(
      { userId: result.insertId },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: result.insertId,
        username,
        email,
        role: userRole,
        phone
      }
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Server error during registration' });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Find user
    const [users] = await pool.execute(
      'SELECT id, username, email, password, role, phone FROM users WHERE email = ?',
      [email]
    );

    if (users.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const user = users[0];

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        phone: user.phone
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Server error during login' });
  }
};

const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const userRole = req.user.role;

    let additionalInfo = null;

    // Get additional info based on role
    if (userRole === 'DOCTOR') {
      const [doctors] = await pool.execute(`
        SELECT d.*, dept.name as department_name 
        FROM doctors d 
        LEFT JOIN departments dept ON d.department_id = dept.id 
        WHERE d.user_id = ?
      `, [userId]);
      if (doctors.length > 0) {
        additionalInfo = doctors[0];
      }
    } else if (userRole === 'PATIENT') {
      const [patients] = await pool.execute(
        'SELECT * FROM patients WHERE user_id = ?',
        [userId]
      );
      if (patients.length > 0) {
        additionalInfo = patients[0];
      }
    }

    res.json({
      user: {
        ...req.user,
        profile: additionalInfo
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { username, phone } = req.body;

    await pool.execute(
      'UPDATE users SET username = ?, phone = ? WHERE id = ?',
      [username || req.user.username, phone || req.user.phone, userId]
    );

    res.json({
      message: 'Profile updated successfully',
      user: {
        ...req.user,
        username: username || req.user.username,
        phone: phone || req.user.phone
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = { register, login, getProfile, updateProfile };


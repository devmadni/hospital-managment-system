const pool = require('../config/database');

const getAllDepartments = async (req, res) => {
  try {
    const [departments] = await pool.execute(`
      SELECT d.*, 
             u.username as head_doctor_name,
             (SELECT COUNT(*) FROM doctors WHERE department_id = d.id) as doctor_count
      FROM departments d
      LEFT JOIN doctors doc ON d.head_doctor_id = doc.id
      LEFT JOIN users u ON doc.user_id = u.id
      WHERE d.is_active = TRUE
      ORDER BY d.name
    `);

    res.json({ departments });
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getDepartmentById = async (req, res) => {
  try {
    const { id } = req.params;

    const [departments] = await pool.execute(`
      SELECT d.*, 
             u.username as head_doctor_name,
             (SELECT COUNT(*) FROM doctors WHERE department_id = d.id) as doctor_count
      FROM departments d
      LEFT JOIN doctors doc ON d.head_doctor_id = doc.id
      LEFT JOIN users u ON doc.user_id = u.id
      WHERE d.id = ?
    `, [id]);

    if (departments.length === 0) {
      return res.status(404).json({ error: 'Department not found' });
    }

    // Get doctors in this department
    const [doctors] = await pool.execute(`
      SELECT d.*, u.username, u.email, u.phone
      FROM doctors d
      JOIN users u ON d.user_id = u.id
      WHERE d.department_id = ? AND d.is_available = TRUE
    `, [id]);

    res.json({ 
      department: departments[0],
      doctors 
    });
  } catch (error) {
    console.error('Get department error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const createDepartment = async (req, res) => {
  try {
    const { name, description, floor_number, phone } = req.body;

    const [result] = await pool.execute(
      'INSERT INTO departments (name, description, floor_number, phone) VALUES (?, ?, ?, ?)',
      [name, description || null, floor_number || null, phone || null]
    );

    res.status(201).json({
      message: 'Department created successfully',
      department: {
        id: result.insertId,
        name,
        description,
        floor_number,
        phone,
        is_active: true
      }
    });
  } catch (error) {
    console.error('Create department error:', error);
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Department with this name already exists' });
    }
    res.status(500).json({ error: 'Server error' });
  }
};

const updateDepartment = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, floor_number, phone, head_doctor_id, is_active } = req.body;

    const [existing] = await pool.execute('SELECT * FROM departments WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ error: 'Department not found' });
    }

    await pool.execute(`
      UPDATE departments 
      SET name = ?, description = ?, floor_number = ?, phone = ?, 
          head_doctor_id = ?, is_active = ?
      WHERE id = ?
    `, [
      name || existing[0].name,
      description !== undefined ? description : existing[0].description,
      floor_number !== undefined ? floor_number : existing[0].floor_number,
      phone !== undefined ? phone : existing[0].phone,
      head_doctor_id !== undefined ? head_doctor_id : existing[0].head_doctor_id,
      is_active !== undefined ? is_active : existing[0].is_active,
      id
    ]);

    res.json({ message: 'Department updated successfully' });
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

const deleteDepartment = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if department has doctors
    const [doctors] = await pool.execute(
      'SELECT COUNT(*) as count FROM doctors WHERE department_id = ?',
      [id]
    );

    if (doctors[0].count > 0) {
      return res.status(400).json({ 
        error: 'Cannot delete department with assigned doctors. Please reassign or remove doctors first.' 
      });
    }

    await pool.execute('DELETE FROM departments WHERE id = ?', [id]);

    res.json({ message: 'Department deleted successfully' });
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment
};


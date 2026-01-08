const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const initializeDatabase = async () => {
  let connection;
  
  try {
    // First, connect without database to create it if it doesn't exist
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: 'Fahad123@'
    });

    // Create database if not exists
    await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME || 'hospital_management_db'}`);
    await connection.query(`USE ${process.env.DB_NAME || 'hospital_management_db'}`);
    console.log('✅ Database created/verified');

    // Read schema file
    const schemaPath = path.join(__dirname, 'schema.sql');
    let schema = fs.readFileSync(schemaPath, 'utf8');

    // Remove comments (-- style and /* */ style)
    schema = schema.replace(/--.*$/gm, ''); // Remove -- comments
    schema = schema.replace(/\/\*[\s\S]*?\*\//g, ''); // Remove /* */ comments

    // Split by semicolon and filter out empty queries
    const queries = schema
      .split(';')
      .map(q => q.trim())
      .filter(q => q.length > 0 && !q.match(/^\s*$/));

    // Execute each query
    for (const query of queries) {
      try {
        // Skip INSERT statements - handle them separately
        if (query.trim().toUpperCase().startsWith('INSERT INTO DEPARTMENTS')) {
          continue;
        }
        await connection.query(query);
      } catch (error) {
        // Ignore errors for "IF NOT EXISTS" operations and duplicate entries
        const errorMsg = error.message.toLowerCase();
        if (!errorMsg.includes('already exists') && 
            !errorMsg.includes('duplicate entry') &&
            !errorMsg.includes('duplicate key')) {
          console.warn(`⚠️  Query warning: ${error.message}`);
          console.warn(`   Query: ${query.substring(0, 100)}...`);
        }
      }
    }

    // Insert default departments only if they don't exist
    try {
      const [existingDepartments] = await connection.query('SELECT COUNT(*) as count FROM departments');
      if (existingDepartments[0].count === 0) {
        await connection.query(`
          INSERT INTO departments (name, description, floor_number, phone) VALUES
          ('Cardiology', 'Heart and cardiovascular system treatment', 2, '555-0101'),
          ('Neurology', 'Brain and nervous system disorders', 3, '555-0102'),
          ('Orthopedics', 'Bones, joints, and muscles treatment', 1, '555-0103'),
          ('Pediatrics', 'Medical care for infants and children', 1, '555-0104'),
          ('Dermatology', 'Skin, hair, and nail conditions', 2, '555-0105'),
          ('Ophthalmology', 'Eye care and vision problems', 2, '555-0106'),
          ('ENT', 'Ear, nose, and throat treatment', 3, '555-0107'),
          ('General Medicine', 'Primary healthcare and general treatment', 1, '555-0108'),
          ('Gynecology', 'Women health and reproductive system', 4, '555-0109'),
          ('Psychiatry', 'Mental health and behavioral disorders', 4, '555-0110')
        `);
        console.log('✅ Default departments inserted');
      }
    } catch (error) {
      console.warn('⚠️  Could not insert departments:', error.message);
    }

    console.log('✅ Database tables initialized successfully');
    
    // Create default admin user if it doesn't exist
    const bcrypt = require('bcryptjs');
    const defaultAdminEmail = process.env.ADMIN_EMAIL || 'admin@hospital.com';
    const defaultAdminPassword = process.env.ADMIN_PASSWORD || 'admin123';
    const defaultAdminUsername = process.env.ADMIN_USERNAME || 'admin';
    
    const hashedPassword = await bcrypt.hash(defaultAdminPassword, 10);
    
    try {
      const [existingAdmin] = await connection.query(
        'SELECT id FROM users WHERE email = ? OR username = ?',
        [defaultAdminEmail, defaultAdminUsername]
      );
      
      if (existingAdmin.length === 0) {
        await connection.query(
          'INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)',
          [defaultAdminUsername, defaultAdminEmail, hashedPassword, 'ADMIN']
        );
        console.log('✅ Default admin user created');
        console.log(`   Username: ${defaultAdminUsername}`);
        console.log(`   Email: ${defaultAdminEmail}`);
        console.log(`   Password: ${defaultAdminPassword}`);
      } else {
        console.log('ℹ️  Admin user already exists');
      }
    } catch (error) {
      console.warn('⚠️  Could not create admin user:', error.message);
    }
    
    // Close initial connection
    await connection.end();

    // Now create the pool with the database
    const pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'hospital_management_db',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0
    });

    // Test pool connection
    const testConnection = await pool.getConnection();
    console.log('✅ Database pool created and connected');
    testConnection.release();

    return pool;
  } catch (error) {
    console.error('❌ Database initialization error:', error.message);
    if (connection) {
      await connection.end();
    }
    throw error;
  }
};

module.exports = initializeDatabase;


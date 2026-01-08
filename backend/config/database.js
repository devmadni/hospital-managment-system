const mysql = require('mysql2/promise');
const initializeDatabase = require('../database/init');
require('dotenv').config();

let pool = null;
let initPromise = null;

// Initialize database and create pool
const init = async () => {
  if (pool) {
    return pool;
  }
  
  if (initPromise) {
    return initPromise;
  }

  initPromise = initializeDatabase()
    .then(p => {
      pool = p;
      return pool;
    })
    .catch(error => {
      console.error('❌ Failed to initialize database:', error);
      throw error;
    });

  return initPromise;
};

// Ensure initialization starts
init();

// Create a proxy object that forwards method calls to the pool after initialization
const poolProxy = {
  // Async methods that wait for initialization
  async execute(...args) {
    const p = await initPromise;
    return p.execute(...args);
  },
  
  async query(...args) {
    const p = await initPromise;
    return p.query(...args);
  },
  
  async getConnection(...args) {
    const p = await initPromise;
    return p.getConnection(...args);
  },
  
  // Export init function
  init
};

module.exports = poolProxy;


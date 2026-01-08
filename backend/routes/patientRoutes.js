const express = require('express');
const router = express.Router();
const {
  getAllPatients,
  getPatientById,
  createPatientProfile,
  updatePatientProfile,
  getPatientMedicalHistory,
  getMyProfile
} = require('../controllers/patientController');
const { authenticate, authorize } = require('../middleware/auth');

// Patient's own profile routes
router.get('/me', authenticate, getMyProfile);
router.post('/profile', authenticate, createPatientProfile);
router.put('/profile', authenticate, updatePatientProfile);

// Admin/Doctor access to all patients
router.get('/', authenticate, authorize('ADMIN', 'DOCTOR'), getAllPatients);
router.get('/:id', authenticate, authorize('ADMIN', 'DOCTOR'), getPatientById);
router.get('/:id/history', authenticate, authorize('ADMIN', 'DOCTOR'), getPatientMedicalHistory);

module.exports = router;


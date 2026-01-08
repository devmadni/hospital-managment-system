const express = require('express');
const router = express.Router();
const {
  getAllMedicalRecords,
  getMedicalRecordById,
  createMedicalRecord,
  updateMedicalRecord,
  getMyMedicalRecords
} = require('../controllers/medicalRecordController');
const { authenticate, authorize } = require('../middleware/auth');

// Patient's own medical records
router.get('/my', authenticate, getMyMedicalRecords);

// Doctor only - create and update
router.post('/', authenticate, authorize('DOCTOR'), createMedicalRecord);
router.put('/:id', authenticate, authorize('DOCTOR'), updateMedicalRecord);

// Admin/Doctor access to all records
router.get('/', authenticate, authorize('ADMIN', 'DOCTOR'), getAllMedicalRecords);
router.get('/:id', authenticate, authorize('ADMIN', 'DOCTOR', 'PATIENT'), getMedicalRecordById);

module.exports = router;


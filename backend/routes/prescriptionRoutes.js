const express = require('express');
const router = express.Router();
const {
  getAllPrescriptions,
  getPrescriptionById,
  createPrescription,
  updatePrescription,
  deletePrescription,
  getMyPrescriptions
} = require('../controllers/prescriptionController');
const { authenticate, authorize } = require('../middleware/auth');

// Patient's own prescriptions
router.get('/my', authenticate, getMyPrescriptions);

// Doctor only - create, update, delete
router.post('/', authenticate, authorize('DOCTOR'), createPrescription);
router.put('/:id', authenticate, authorize('DOCTOR'), updatePrescription);
router.delete('/:id', authenticate, authorize('DOCTOR', 'ADMIN'), deletePrescription);

// Admin/Doctor access to all prescriptions
router.get('/', authenticate, authorize('ADMIN', 'DOCTOR'), getAllPrescriptions);
router.get('/:id', authenticate, getPrescriptionById);

module.exports = router;


const express = require('express');
const router = express.Router();
const {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getDoctorSchedule
} = require('../controllers/doctorController');
const { authenticate, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getAllDoctors);
router.get('/:id', getDoctorById);
router.get('/:id/schedule', getDoctorSchedule);

// Admin only routes
router.post('/', authenticate, authorize('ADMIN'), createDoctor);
router.put('/:id', authenticate, authorize('ADMIN', 'DOCTOR'), updateDoctor);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteDoctor);

module.exports = router;


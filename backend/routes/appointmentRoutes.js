const express = require('express');
const router = express.Router();
const {
  getAllAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointmentStatus,
  cancelAppointment,
  getMyAppointments
} = require('../controllers/appointmentController');
const { authenticate, authorize } = require('../middleware/auth');

// Patient's own appointments
router.get('/my', authenticate, getMyAppointments);
router.post('/', authenticate, createAppointment);
router.put('/:id/cancel', authenticate, cancelAppointment);

// Admin/Doctor access
router.get('/', authenticate, authorize('ADMIN', 'DOCTOR'), getAllAppointments);
router.get('/:id', authenticate, getAppointmentById);
router.put('/:id/status', authenticate, authorize('ADMIN', 'DOCTOR'), updateAppointmentStatus);

module.exports = router;


const express = require('express');
const router = express.Router();
const {
  getAllDepartments,
  getDepartmentById,
  createDepartment,
  updateDepartment,
  deleteDepartment
} = require('../controllers/departmentController');
const { authenticate, authorize } = require('../middleware/auth');

// Public routes
router.get('/', getAllDepartments);
router.get('/:id', getDepartmentById);

// Admin only routes
router.post('/', authenticate, authorize('ADMIN'), createDepartment);
router.put('/:id', authenticate, authorize('ADMIN'), updateDepartment);
router.delete('/:id', authenticate, authorize('ADMIN'), deleteDepartment);

module.exports = router;


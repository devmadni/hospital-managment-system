const { body, param, query } = require('express-validator');

const validateRegistration = [
  body('username')
    .trim()
    .isLength({ min: 3, max: 50 })
    .withMessage('Username must be between 3 and 50 characters'),
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters'),
  body('phone')
    .optional()
    .trim()
    .isMobilePhone()
    .withMessage('Invalid phone number')
];

const validateLogin = [
  body('email')
    .trim()
    .isEmail()
    .normalizeEmail()
    .withMessage('Invalid email address'),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
];

const validatePatient = [
  body('date_of_birth')
    .isDate()
    .withMessage('Valid date of birth is required'),
  body('gender')
    .isIn(['MALE', 'FEMALE', 'OTHER'])
    .withMessage('Gender must be MALE, FEMALE, or OTHER'),
  body('blood_group')
    .optional()
    .isIn(['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'])
    .withMessage('Invalid blood group'),
  body('address')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Address must not exceed 500 characters'),
  body('emergency_contact')
    .optional()
    .trim(),
  body('emergency_contact_name')
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage('Emergency contact name must not exceed 100 characters')
];

const validateDoctor = [
  body('department_id')
    .isInt({ min: 1 })
    .withMessage('Valid department ID is required'),
  body('specialization')
    .trim()
    .isLength({ min: 2, max: 150 })
    .withMessage('Specialization must be between 2 and 150 characters'),
  body('qualification')
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage('Qualification must be between 2 and 255 characters'),
  body('license_number')
    .trim()
    .isLength({ min: 5, max: 50 })
    .withMessage('License number must be between 5 and 50 characters'),
  body('experience_years')
    .optional()
    .isInt({ min: 0, max: 60 })
    .withMessage('Experience years must be between 0 and 60'),
  body('consultation_fee')
    .optional()
    .isFloat({ min: 0 })
    .withMessage('Consultation fee must be a positive number')
];

const validateAppointment = [
  body('doctor_id')
    .isInt({ min: 1 })
    .withMessage('Valid doctor ID is required'),
  body('appointment_date')
    .isDate()
    .withMessage('Valid appointment date is required'),
  body('appointment_time')
    .matches(/^([01]?[0-9]|2[0-3]):[0-5][0-9](:[0-5][0-9])?$/)
    .withMessage('Valid appointment time is required (HH:MM format)'),
  body('type')
    .optional()
    .isIn(['CONSULTATION', 'FOLLOW_UP', 'EMERGENCY', 'ROUTINE_CHECKUP'])
    .withMessage('Invalid appointment type'),
  body('symptoms')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Symptoms description must not exceed 1000 characters')
];

const validateMedicalRecord = [
  body('patient_id')
    .isInt({ min: 1 })
    .withMessage('Valid patient ID is required'),
  body('diagnosis')
    .trim()
    .isLength({ min: 5 })
    .withMessage('Diagnosis is required and must be at least 5 characters'),
  body('treatment')
    .optional()
    .trim(),
  body('notes')
    .optional()
    .trim(),
  body('record_date')
    .isDate()
    .withMessage('Valid record date is required')
];

const validatePrescription = [
  body('medicine_name')
    .trim()
    .isLength({ min: 2, max: 200 })
    .withMessage('Medicine name must be between 2 and 200 characters'),
  body('dosage')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Dosage is required'),
  body('frequency')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Frequency is required'),
  body('duration')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Duration is required'),
  body('instructions')
    .optional()
    .trim()
];

const validateId = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Valid ID is required')
];

module.exports = {
  validateRegistration,
  validateLogin,
  validatePatient,
  validateDoctor,
  validateAppointment,
  validateMedicalRecord,
  validatePrescription,
  validateId
};


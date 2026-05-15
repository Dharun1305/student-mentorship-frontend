// Input Validation Chains using express-validator
// Centralized validation rules for all endpoints

const { body, param, query, validationResult } = require('express-validator');

/**
 * Middleware: Process validation results
 * Returns 400 with error details if validation fails
 */
const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: errors.array().map(e => ({
                field: e.path,
                message: e.msg
            }))
        });
    }
    next();
};

// --- Auth Validators ---

const loginValidator = [
    body('email')
        .isEmail().withMessage('Valid email is required')
        .normalizeEmail(),
    body('password')
        .notEmpty().withMessage('Password is required')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    validate
];

const registerValidator = [
    body('name')
        .trim()
        .notEmpty().withMessage('Name is required')
        .isLength({ min: 2, max: 100 }).withMessage('Name must be 2–100 characters')
        .escape(),
    body('email')
        .isEmail().withMessage('Valid email is required')
        .normalizeEmail(),
    body('password')
        .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
        .matches(/\d/).withMessage('Password must contain at least one number'),
    body('role')
        .isIn(['student', 'mentor', 'tutor']).withMessage('Role must be student, mentor, or tutor'),
    body('department')
        .optional()
        .trim()
        .escape(),
    body('reg_no')
        .optional()
        .trim()
        .escape(),
    body('section')
        .optional()
        .trim()
        .escape(),
    body('batch')
        .optional()
        .trim()
        .escape(),
    validate
];

// --- Meeting Validators ---

const meetingValidator = [
    body('studentId')
        .isInt({ min: 1 }).withMessage('Valid student ID is required'),
    body('date')
        .isISO8601().withMessage('Valid date is required (YYYY-MM-DD)'),
    body('note')
        .trim()
        .notEmpty().withMessage('Meeting note is required')
        .isLength({ max: 2000 }).withMessage('Note must be under 2000 characters')
        .escape(),
    body('title')
        .optional()
        .trim()
        .isLength({ max: 255 }).withMessage('Title must be under 255 characters')
        .escape(),
    validate
];

const meetingStatusValidator = [
    param('id')
        .isInt({ min: 1 }).withMessage('Valid meeting ID is required'),
    body('status')
        .isIn(['approved', 'rejected', 'completed']).withMessage('Status must be approved, rejected, or completed'),
    validate
];

// --- Marks Validators ---

const marksValidator = [
    body('studentId')
        .isInt({ min: 1 }).withMessage('Valid student ID is required'),
    body('subject')
        .trim()
        .notEmpty().withMessage('Subject is required')
        .isLength({ max: 100 }).withMessage('Subject must be under 100 characters')
        .escape(),
    body('score')
        .isFloat({ min: 0, max: 100 }).withMessage('Score must be between 0 and 100'),
    body('iaNumber')
        .optional()
        .isInt({ min: 1, max: 5 }).withMessage('IA number must be between 1 and 5'),
    validate
];

// --- Assignment Validator ---

const assignmentValidator = [
    body('studentId')
        .isInt({ min: 1 }).withMessage('Valid student ID is required'),
    body('mentorId')
        .isInt({ min: 1 }).withMessage('Valid mentor ID is required'),
    validate
];

// --- Feedback Validator ---

const feedbackValidator = [
    body('toUserId')
        .isInt({ min: 1 }).withMessage('Valid recipient user ID is required'),
    body('content')
        .trim()
        .notEmpty().withMessage('Feedback content is required')
        .isLength({ max: 2000 }).withMessage('Feedback must be under 2000 characters')
        .escape(),
    body('rating')
        .optional()
        .isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
    body('meetingId')
        .optional()
        .isInt({ min: 1 }).withMessage('Valid meeting ID is required'),
    validate
];

// --- Progress Validator ---

const progressValidator = [
    body('studentId')
        .isInt({ min: 1 }).withMessage('Valid student ID is required'),
    body('academicStatus')
        .optional()
        .trim()
        .isLength({ max: 500 }).withMessage('Academic status must be under 500 characters')
        .escape(),
    body('personalDevelopment')
        .optional()
        .trim()
        .isLength({ max: 500 }).withMessage('Personal development must be under 500 characters')
        .escape(),
    body('notes')
        .optional()
        .trim()
        .isLength({ max: 2000 }).withMessage('Notes must be under 2000 characters')
        .escape(),
    validate
];

// --- Pagination Validator ---

const paginationValidator = [
    query('page')
        .optional()
        .isInt({ min: 1 }).withMessage('Page must be a positive integer'),
    query('limit')
        .optional()
        .isInt({ min: 1, max: 100 }).withMessage('Limit must be between 1 and 100'),
    validate
];

// --- ID Param Validator ---

const idParamValidator = [
    param('id')
        .isInt({ min: 1 }).withMessage('Valid ID is required'),
    validate
];

module.exports = {
    validate,
    loginValidator,
    registerValidator,
    meetingValidator,
    meetingStatusValidator,
    marksValidator,
    assignmentValidator,
    feedbackValidator,
    progressValidator,
    paginationValidator,
    idParamValidator
};

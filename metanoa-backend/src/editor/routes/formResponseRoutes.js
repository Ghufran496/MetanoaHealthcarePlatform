const express = require('express');
const formResponseController = require('../controllers/formResponseController');
const authenticateRequest = require('../middleware/authenticateRequest');

const router = express.Router();

// GET /api/form-responses - Get all form responses
router.get('/', authenticateRequest, formResponseController.getAllFormResponses);

//GET patient submission
router.get('/patient/:id', authenticateRequest, formResponseController.getPatientSubmissionById);

//update patient submission
router.put('/patient/:id', authenticateRequest, formResponseController.updatePatientSubmission);

// GET /api/form-responses/stats - Get form response statistics
router.get('/stats', formResponseController.getFormResponseStats);

// GET /api/form-responses/form/:formId - Get form responses by form ID
router.get('/form/:formId', authenticateRequest, formResponseController.getFormResponsesByFormId);

// GET /api/form-responses/form/:formId/export - Export form responses
router.get('/form/:formId/export', authenticateRequest, formResponseController.exportFormResponses);

// GET /api/form-responses/status/:status - Get form responses by status
router.get('/status/:status', formResponseController.getFormResponsesByStatus);

// GET /api/form-responses/user/:userId - Get form responses by user
router.get('/user/:userId', formResponseController.getFormResponsesByUser);

// GET /api/form-responses/:id - Get a specific form response by ID
router.get('/:id', authenticateRequest, formResponseController.getFormResponseById);

// POST /api/form-responses - Create a new form response
router.post('/', authenticateRequest, formResponseController.createFormResponse);

// PUT /api/form-responses/:id - Update a form response
router.put('/:id', authenticateRequest, formResponseController.updateFormResponse);

// PUT /api/form-responses/:id/submit - Submit a form response
router.put('/:id/submit', authenticateRequest, formResponseController.submitFormResponse);

// DELETE /api/form-responses/:id - Delete a form response
router.delete('/:id', authenticateRequest, formResponseController.deleteFormResponse);

module.exports = router;
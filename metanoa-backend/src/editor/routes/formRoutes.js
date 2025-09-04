const express = require('express');
const formController = require('../controllers/formController');
const authenticateRequest = require('../middleware/authenticateRequest');


const router = express.Router();

// GET /api/forms - Get all forms
router.get('/', formController.getAllForms);

// GET /api/forms/search - Search forms
router.get('/search', formController.searchForms);

// GET /api/forms/stats - Get form statistics
router.get('/stats', formController.getFormStats);

// GET /api/forms/type/:type - Get forms by type
router.get('/type/:type', formController.getFormsByType);

// GET /api/forms/workspace/:workspaceId - Get forms by workspace
router.get('/workspace/:workspaceId', formController.getFormsByWorkspace);

// GET /api/forms/workspace/:workspaceId/search - Search forms within a workspace
router.get('/workspace/:workspaceId/search', formController.searchFormsInWorkspace);

// GET /api/forms/:id - Get a specific form by ID
router.get('/:id', formController.getFormById);

// POST /api/forms - Create a new form
router.post('/', formController.createForm);

// POST /api/forms/:id/submit - Submit a form response
router.post('/:id/submit', formController.submitFormResponse);

// PUT /api/forms/:id - Update a form
router.put('/:id', formController.updateForm);

// DELETE /api/forms/:id - Delete a form
router.delete('/:id', formController.deleteForm);

module.exports = router;
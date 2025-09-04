const express = require('express');
const workspaceController = require('../controllers/workspaceController');

const router = express.Router();

// GET /api/workspaces - Get all workspaces
router.get('/', workspaceController.getAllWorkspaces);

// GET /api/workspaces/search - Search workspaces
router.get('/search', workspaceController.searchWorkspaces);

// GET /api/workspaces/stats - Get workspace statistics
router.get('/stats', workspaceController.getWorkspaceStats);

// GET /api/workspaces/:id/with-forms - Get workspace with its forms
router.get('/:id/with-forms', workspaceController.getWorkspaceWithForms);

// GET /api/workspaces/:id - Get a specific workspace by ID
router.get('/:id', workspaceController.getWorkspaceById);

// POST /api/workspaces - Create a new workspace
router.post('/', workspaceController.createWorkspace);

// PUT /api/workspaces/:id - Update a workspace
router.put('/:id', workspaceController.updateWorkspace);

// DELETE /api/workspaces/:id - Delete a workspace
router.delete('/:id', workspaceController.deleteWorkspace);

module.exports = router;
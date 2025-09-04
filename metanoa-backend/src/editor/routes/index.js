const express = require('express');
const databaseRoutes = require('./databaseRoutes');
const workspaceRoutes = require('./workspaceRoutes');
const formRoutes = require('./formRoutes');
const formResponseRoutes = require('./formResponseRoutes');
const uploadRoutes = require('./uploadRoutes');
const authRoutes = require('./authRoutes');
const consultantRoutes = require('./consultantRoutes');
const patientRoutes = require('./patientRoutes');
const goalRoutes = require('./goalRoutes');
const sessionRoutes = require('./sessionRoutes');
const calendarRoutes = require('./calendarRoutes');
const reportRoutes = require('./reportRoutes');

const router = express.Router();


// API routes
router.use('/api/database', databaseRoutes);
router.use('/api/workspaces', workspaceRoutes);
router.use('/api/forms', formRoutes);
router.use('/api/form-responses', formResponseRoutes);
router.use('/api/upload', uploadRoutes);
router.use('/api/auth', authRoutes);
router.use('/api/consultant', consultantRoutes);
router.use('/api/patient', patientRoutes);
router.use('/api/goal', goalRoutes);
router.use('/api/session', sessionRoutes);
router.use('/api/calendar', calendarRoutes);
router.use('/api/report', reportRoutes);

// 404 handler for API routes
router.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
    path: req.originalUrl,
    availableRoutes: [
      'GET /',
      'GET /api/test',
      'GET /api/health',
      'GET /api/database/test-connection',
      'GET /api/database/tables',
      'GET /api/database/tables/:tableName/schema',

      'GET /api/workspaces',
      'POST /api/workspaces',
      'GET /api/workspaces/:id',
      'GET /api/workspaces/:id/with-forms',
      'PUT /api/workspaces/:id',
      'DELETE /api/workspaces/:id',
      'GET /api/workspaces/search',
      'GET /api/workspaces/stats',
      'GET /api/forms',
      'POST /api/forms',
      'GET /api/forms/:id',
      'PUT /api/forms/:id',
      'DELETE /api/forms/:id',
      'GET /api/forms/search',
      'GET /api/forms/stats',
      'GET /api/forms/type/:type',
      'GET /api/forms/workspace/:workspaceId',
      'GET /api/forms/workspace/:workspaceId/search',
      'POST /api/forms/:id/submit',
      'GET /api/form-responses',
      'POST /api/form-responses',
      'GET /api/form-responses/:id',
      'PUT /api/form-responses/:id',
      'DELETE /api/form-responses/:id',
      'GET /api/form-responses/form/:formId',
      'GET /api/form-responses/form/:formId/export',
      'GET /api/form-responses/status/:status',
      'GET /api/form-responses/user/:userId',
      'GET /api/form-responses/stats',
      'PUT /api/form-responses/:id/submit',
      'POST /api/upload',
      'GET /api/upload/:filename',
      'DELETE /api/upload/:filename',
      
      // Patient routes
      'GET /api/patient',
      'GET /api/patient/:id',
      'POST /api/patient',
      'DELETE /api/patient/:id',
      'GET /api/patient/forms-available/:patientId',
      'GET /api/patient/forms-assigned/:patientId',
      'POST /api/patient/assign-form/:patientId',
      'DELETE /api/patient/unassign-form/:patientId',
      'DELETE /api/patient/form-response/:id',
      'GET /api/patient/assessment-report/:patientId/:formId',
      'GET /api/patient/therapy-goals/:patientId',
      'GET /api/patient/therapy-plan/:patientId',
      'PUT /api/patient/assessment-report/:patientId/:formId',
      'PUT /api/patient/therapy-goals/:patientId',
      'PUT /api/patient/session-plan/:patientId/:sessionId',
      'PUT /api/patient/session-notes/:patientId/:sessionId',
      'PUT /api/patient/session-soap-notes/:patientId/:sessionId',
      'GET /api/patient/add-session/:patientId',
      
      // Client routes (same as patient routes)
      'GET /api/patient/clients',
      'GET /api/patient/clients/:id',
      'POST /api/patient/clients',
      'DELETE /api/patient/clients/:id',
      'GET /api/patient/clients/forms-available/:clientId',
      'GET /api/patient/clients/forms-assigned/:clientId',
      'POST /api/patient/clients/assign-form/:clientId',
      'DELETE /api/patient/clients/unassign-form/:clientId',
      'DELETE /api/patient/clients/form-response/:id',
      'GET /api/patient/clients/assessment-report/:clientId/:formId',
      'GET /api/patient/clients/therapy-goals/:clientId',
      'GET /api/patient/clients/therapy-plan/:clientId',
      'PUT /api/patient/clients/assessment-report/:clientId/:formId',
      'PUT /api/patient/clients/therapy-goals/:clientId',
      'PUT /api/patient/clients/session-plan/:clientId/:sessionId',
      'PUT /api/patient/clients/session-notes/:clientId/:sessionId',
      'PUT /api/patient/clients/session-soap-notes/:clientId/:sessionId',
      'GET /api/patient/clients/add-session/:clientId'
    ]
  });
});

module.exports = router;
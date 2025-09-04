const express = require('express');
const patientController = require('../controllers/patientController');
const authenticateRequest = require('../middleware/authenticateRequest');

const router = express.Router();
const { supabase } = require('../../supabaseClient');

// Client routes (using same controller methods) - MUST come before :id routes
router.get('/clients', authenticateRequest, patientController.getPatients);
router.get('/clients/:id', authenticateRequest, patientController.getPatient);
router.post('/clients', authenticateRequest, patientController.postPatient);

router.get('/clients/progress/:patientId/:departmentId', authenticateRequest, patientController.getProgress);
router.get('/clients/assessments/:patientId/:departmentId', authenticateRequest, patientController.getAssessments);


router.get('/clients/forms-available/:clientId', authenticateRequest, patientController.getFormsAvailable);
router.get('/clients/forms-assigned/:clientId', authenticateRequest, patientController.getFormsAssigned);
router.post('/clients/assign-form/:clientId', authenticateRequest, patientController.assignFormToPatient);
router.delete('/clients/unassign-form/:clientId', authenticateRequest, patientController.unassignFormFromPatient);
router.delete('/clients/form-response/:id', authenticateRequest, patientController.deleteFormResponse);
router.delete('/clients/:id', authenticateRequest, patientController.deletePatient);

router.get('/clients/assessment-report/:clientId/:formId', authenticateRequest, patientController.getAssessmentReport);
router.get('/clients/therapy-goals/:clientId', authenticateRequest, patientController.getTherapyGoals);
router.get('/clients/therapy-plan/:clientId', authenticateRequest, patientController.getTherapyPlan);

router.put('/clients/assessment-report/:clientId/:formId', authenticateRequest, patientController.updateAssessmentReport);
router.put('/clients/therapy-goals/:clientId', authenticateRequest, patientController.updateTherapyGoals);
router.put('/clients/session-plan/:clientId/:sessionId', authenticateRequest, patientController.updateSessionPlan);
router.put('/clients/session-notes/:clientId/:sessionId', authenticateRequest, patientController.updateSessionNotes);
router.put('/clients/session-soap-notes/:clientId/:sessionId', authenticateRequest, patientController.updateSessionSoapNotes);
router.get('/clients/add-session/:clientId', authenticateRequest, patientController.getAddNewSession);

// Patient routes
router.get('/', authenticateRequest, patientController.getPatients);
router.get('/:id', authenticateRequest, patientController.getPatient);
router.post('/', authenticateRequest, patientController.postPatient);

router.get('/assessments/:patientId', authenticateRequest, patientController.getAssessments);
router.get('/forms-available/:patientId', authenticateRequest, patientController.getFormsAvailable);
router.get('/forms-assigned/:patientId', authenticateRequest, patientController.getFormsAssigned);
router.post('/assign-form/:patientId', authenticateRequest, patientController.assignFormToPatient);
router.delete('/unassign-form/:patientId', authenticateRequest, patientController.unassignFormFromPatient);
router.delete('/form-response/:id', authenticateRequest, patientController.deleteFormResponse);
router.delete('/:id', authenticateRequest, patientController.deletePatient);

router.get('/assessment-report/:patientId/:formId', authenticateRequest, patientController.getAssessmentReport);
router.get('/therapy-goals/:patientId', authenticateRequest, patientController.getTherapyGoals);
router.get('/therapy-plan/:patientId', authenticateRequest, patientController.getTherapyPlan);

router.put('/assessment-report/:patientId/:formId', authenticateRequest, patientController.updateAssessmentReport);
router.put('/therapy-goals/:patientId', authenticateRequest, patientController.updateTherapyGoals);
router.put('/session-plan/:patientId/:sessionId', authenticateRequest, patientController.updateSessionPlan);
router.put('/session-notes/:patientId/:sessionId', authenticateRequest, patientController.updateSessionNotes);
router.put('/session-soap-notes/:patientId/:sessionId', authenticateRequest, patientController.updateSessionSoapNotes);
router.get('/add-session/:patientId', authenticateRequest, patientController.getAddNewSession);



module.exports = router;
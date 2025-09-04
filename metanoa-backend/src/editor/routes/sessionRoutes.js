const express = require('express');
const SessionController = require('../controllers/sessionController');
const authenticateRequest = require('../middleware/authenticateRequest');

const router = express.Router();

const sessionController = new SessionController();

router.post('/plan', authenticateRequest, sessionController.generateSessionPlan.bind(sessionController));
router.post('/soap-notes', authenticateRequest, sessionController.generateSoapNotes.bind(sessionController));
router.post('/:clientId/:departmentId', authenticateRequest, sessionController.addSession.bind(sessionController));

router.get('/list/client/:clientId/department/:departmentId', authenticateRequest, sessionController.getSessionsByClient.bind(sessionController));
router.get('/:sessionId', authenticateRequest, sessionController.getSessionById.bind(sessionController));
router.put('/:sessionId', authenticateRequest, sessionController.updateSession.bind(sessionController));

//Delete session
router.delete('/:sessionId', authenticateRequest, sessionController.deleteSession.bind(sessionController));

module.exports = router;
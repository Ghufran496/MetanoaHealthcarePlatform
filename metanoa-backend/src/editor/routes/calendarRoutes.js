const express = require('express');
const CalendarController = require('../controllers/calendarController');
const authenticateRequest = require('../middleware/authenticateRequest');

const router = express.Router();

const calendarController = new CalendarController();

router.post('/session', authenticateRequest, calendarController.createSession.bind(calendarController));
router.get('/sessions', authenticateRequest, calendarController.getSessions.bind(calendarController));


module.exports = router;
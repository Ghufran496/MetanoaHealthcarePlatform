const express = require('express');
const consultantController = require('../controllers/consultantController');
const authenticateRequest = require('../middleware/authenticateRequest');

const router = express.Router();
const { supabase } = require('../../supabaseClient');



router.get('/appointments', authenticateRequest, consultantController.getAppointments);
router.post('/appointment', authenticateRequest, consultantController.postAppointment);

//Assign all departments to all clients
//router.post('/assign-departments', authenticateRequest, consultantController.assignDepartmentsToClients);

module.exports = router;
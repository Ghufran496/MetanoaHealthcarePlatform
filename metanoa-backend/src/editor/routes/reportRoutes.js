const express = require('express');
const ReportController = require('../controllers/reportController');
const authenticateRequest = require('../middleware/authenticateRequest');

const router = express.Router();

const reportController = new ReportController();

router.post('/generate', authenticateRequest, reportController.generateReport.bind(reportController));

module.exports = router;
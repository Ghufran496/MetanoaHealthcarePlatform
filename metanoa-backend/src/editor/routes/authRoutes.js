const express = require('express');
const authController = require('../controllers/authController');
const authenticateRequest = require('../middleware/authenticateRequest');

const router = express.Router();

router.post('/user', authenticateRequest, authController.createUser);
router.post('/users', authenticateRequest, authController.createUsers);

//Get user
router.get('/user', authenticateRequest, authController.getAuthUser);

module.exports = router;
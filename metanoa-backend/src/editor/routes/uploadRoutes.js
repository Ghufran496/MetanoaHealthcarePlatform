const express = require('express');
const uploadController = require('../controllers/uploadController');

const router = express.Router();

// POST /api/upload - Upload an image
router.post('/', uploadController.uploadImage);

// GET /api/upload/:filename - Get image info
router.get('/:filename', uploadController.getImageInfo);

// DELETE /api/upload/:filename - Delete an image
router.delete('/:filename', uploadController.deleteImage);

module.exports = router; 
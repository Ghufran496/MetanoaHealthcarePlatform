const express = require('express');
const databaseService = require('../services/databaseService');

const router = express.Router();

// Test database connection
router.get('/test-connection', async (req, res) => {
  try {
    const result = await databaseService.testConnection();
    
    if (result.success) {
      res.json({
        success: true,
        message: 'Database connection test successful',
        data: result
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'Database connection test failed',
        error: result
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Database connection test error',
      error: error.message
    });
  }
});

// List all tables
router.get('/tables', async (req, res) => {
  try {
    const result = await databaseService.listTables();
    
    res.json({
      success: result.success,
      message: result.message,
      data: result.data || null,
      error: result.error || null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error listing tables',
      error: error.message
    });
  }
});

// Get table schema
router.get('/tables/:tableName/schema', async (req, res) => {
  try {
    const { tableName } = req.params;
    const result = await databaseService.getTableSchema(tableName);
    
    res.json({
      success: result.success,
      message: result.message,
      data: result.data || null,
      tableName: tableName,
      error: result.error || null
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error getting table schema',
      error: error.message
    });
  }
});



module.exports = router;
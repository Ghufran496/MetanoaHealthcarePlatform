require('dotenv').config();
const appConfig = require('./src/config/app');
const databaseConfig = require('./src/config/database');

const app = appConfig.getApp();
const PORT = process.env.PORT || 5000;

// Initialize Supabase connection
async function initializeDatabase() {
  try {
    await databaseConfig.connectSupabase();
    console.log('🗄️  Database initialization completed');
  } catch (error) {
    console.error('❌ Database initialization failed:', error.message);
    // Don't exit the process, let the server start anyway
    console.log('⚠️  Server will continue without database connection');
  }
}

// Initialize database on startup
initializeDatabase();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('🛑 SIGTERM received. Shutting down gracefully...');
  await databaseConfig.closeConnection();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('🛑 SIGINT received. Shutting down gracefully...');
  await databaseConfig.closeConnection();
  process.exit(0);
});

// Start server
const server = app.listen(PORT, () => {
  console.log('🚀 EdHealthCare Backend Server Started');
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 Server running on: http://localhost:${PORT}`);
  console.log(`🔗 API Base URL: http://localhost:${PORT}/api`);
  console.log('📋 Available endpoints:');
  console.log('   GET / - Welcome message');
  console.log('   GET /api/test - Test endpoint');
  console.log('   GET /api/health - Health check');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
  console.error('❌ Unhandled Promise Rejection:', err.message);
  server.close(() => {
    process.exit(1);
  });
});

module.exports = app;
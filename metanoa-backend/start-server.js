#!/usr/bin/env node

const { spawn } = require('child_process');
const fetch = require('node-fetch');

console.log('🚀 Starting EdHealthCare Backend Server...\n');

// Start the server
const serverProcess = spawn('npm', ['start'], {
  stdio: 'inherit',
  shell: true
});

// Function to check if server is running
async function checkServer() {
  try {
    const response = await fetch('http://localhost:5000/');
    if (response.ok) {
      console.log('✅ Server is running and responding!');
      console.log('🌐 Backend API: http://localhost:5000/api');
      console.log('📋 Available endpoints:');
      console.log('   GET /api/workspaces - Get all workspaces');
      console.log('   POST /api/workspaces - Create workspace');
      console.log('   GET /api/health - Health check');
      console.log('   GET /api/test - Test endpoint');
      return true;
    }
  } catch (error) {
    return false;
  }
}

// Wait for server to start and then check
setTimeout(async () => {
  console.log('\n🔍 Checking if server is responding...');
  const isRunning = await checkServer();
  
  if (!isRunning) {
    console.log('⚠️  Server might still be starting up. Please wait a moment and try accessing:');
    console.log('   http://localhost:5000/api/workspaces');
  }
}, 3000);

// Handle process termination
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server...');
  serverProcess.kill('SIGINT');
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down server...');
  serverProcess.kill('SIGTERM');
  process.exit(0);
});
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const logger = require('../editor/middleware/logger');
const errorHandler = require('../editor/middleware/errorHandler');
const routes = require('../editor/routes');

class AppConfig {
  constructor() {
    this.app = express();
    this.setupMiddleware();
    this.setupRoutes();
    this.setupErrorHandling();
  }

  setupMiddleware() {
    // Security middleware
    this.app.use(helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" }
    }));

    // CORS configuration
    const corsOptions = {
      origin: [
        process.env.FRONTEND_URL || 'http://localhost:3000',
        'http://localhost:5173', // Vite default port
        'http://localhost:3000', // React default port
        'http://localhost:4173',  // Vite preview port
        'https://react.metanoa.ai',
      ],
      credentials: true,
      optionsSuccessStatus: 200,
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
    };
    this.app.use(cors(corsOptions));

    this.app.options('*', cors(corsOptions));
    // Logging middleware
    this.app.use(logger);

    // Body parsing middleware
    this.app.use(express.json({ limit: '10mb' }));
    this.app.use(express.urlencoded({ extended: true, limit: '10mb' }));

    // Response time middleware
    this.app.use((req, res, next) => {
      const start = Date.now();
      
      // Override the end method to set header before response is sent
      const originalEnd = res.end;
      res.end = function(...args) {
        const duration = Date.now() - start;
        // Only set header if response hasn't been sent yet
        if (!res.headersSent) {
          res.setHeader('X-Response-Time', `${duration}ms`);
        }
        originalEnd.apply(this, args);
      };
      
      next();
    });
  }

  setupRoutes() {
    // API routes
    this.app.use('/', routes);
  }

  setupErrorHandling() {
    // Global error handler
    this.app.use(errorHandler);
  }

  getApp() {
    return this.app;
  }
}

module.exports = new AppConfig();
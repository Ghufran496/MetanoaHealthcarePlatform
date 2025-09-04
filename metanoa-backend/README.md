# EdHealthCare Backend API

A Node.js Express backend API for the EdHealthCare application.

## Features

- Express.js server setup
- CORS enabled for cross-origin requests
- Security headers with Helmet
- Request logging with Morgan
- Environment variable configuration
- Error handling middleware
- Health check endpoint
- Dummy test endpoint for development

## Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create and configure your `.env` file (already created with default values)

3. Start the development server:
```bash
npm run dev
```

Or start the production server:
```bash
npm start
```

## API Endpoints

### Base URL
```
http://localhost:5000
```

### Available Endpoints

- **GET /** - Welcome message and server status
- **GET /api/test** - Dummy test endpoint with sample data
- **GET /api/health** - Health check endpoint

### Example Responses

#### GET /api/test
```json
{
  "success": true,
  "message": "This is a dummy test endpoint",
  "data": {
    "id": 1,
    "name": "Test User",
    "email": "test@example.com",
    "role": "patient",
    "createdAt": "2024-01-01T00:00:00.000Z"
  }
}
```

#### GET /api/health
```json
{
  "status": "OK",
  "uptime": 123.456,
  "timestamp": "2024-01-01T00:00:00.000Z",
  "environment": "development"
}
```

## Scripts

- `npm start` - Start the production server
- `npm run dev` - Start the development server with nodemon (auto-restart on changes)

## Environment Variables

Configure the following variables in your `.env` file:

- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment (development/production)

## Project Structure

```
Backend/
├── server.js                    # Main server entry point
├── package.json                 # Project dependencies and scripts
├── .env                        # Environment variables
├── .gitignore                  # Git ignore rules
├── README.md                   # This file
└── src/
    ├── config/
    │   ├── app.js              # Express app configuration
    │   └── database.js         # Database configuration
    ├── controllers/
    │   └── testController.js   # Test controller (MVC Controller layer)
    ├── services/
    │   └── testService.js      # Business logic (Service layer)
    ├── models/
    │   └── User.js             # Data models (MVC Model layer)
    ├── routes/
    │   ├── index.js            # Main route handler
    │   └── testRoutes.js       # Test routes
    └── middleware/
        ├── errorHandler.js     # Global error handling
        └── logger.js           # Request logging
```

## Architecture

This backend follows the **MVC (Model-View-Controller) pattern with Service Layer**:

- **Models** (`src/models/`): Data structure and database interaction logic
- **Controllers** (`src/controllers/`): Handle HTTP requests and responses
- **Services** (`src/services/`): Business logic and data processing
- **Routes** (`src/routes/`): API endpoint definitions
- **Middleware** (`src/middleware/`): Custom middleware functions
- **Config** (`src/config/`): Application and database configuration

*Note: View layer is omitted since you have a separate React frontend.*

## Testing the API

You can test the API endpoints using:

1. **Browser**: Navigate to `http://localhost:5000/api/test`
2. **cURL**:
   ```bash
   curl http://localhost:5000/api/test
   ```
3. **Postman**: Import the endpoints and test them
4. **Any HTTP client**: Send GET requests to the available endpoints

## Next Steps

- Add database integration (MongoDB, PostgreSQL, etc.)
- Implement authentication and authorization
- Add more API routes for your healthcare application
- Add input validation and sanitization
- Implement rate limiting
- Add unit and integration tests
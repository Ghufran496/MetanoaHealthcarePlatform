# Supabase Configuration for EdHealthCare Backend

This document explains how the Supabase database is configured and how to use it in the EdHealthCare backend application.

## Configuration Overview

The backend is now configured to work with your local Supabase instance running on Docker. The configuration includes:

### Environment Variables (.env)
```env
# Supabase Configuration (Local Development)
SUPABASE_URL=http://127.0.0.1:54321
SUPABASE_ANON_KEY=<REPLACE_WITH_LOCAL_ANON_KEY>
SUPABASE_SERVICE_ROLE_KEY=<REPLACE_WITH_LOCAL_SERVICE_ROLE_KEY>

# Direct Database Connection (PostgreSQL)
DB_URL=postgresql://postgres:postgres@127.0.0.1:54322/postgres

# Additional Supabase URLs (for reference)
SUPABASE_GRAPHQL_URL=http://127.0.0.1:54321/graphql/v1
SUPABASE_STORAGE_URL=http://127.0.0.1:54321/storage/v1/s3
SUPABASE_STUDIO_URL=http://127.0.0.1:54323
```

## Files Modified/Created

### 1. Database Configuration (`src/config/database.js`)
- Configured Supabase client initialization
- Added connection testing and health check methods
- Includes both anon and service role client support
- Provides helper methods for database operations

### 2. Database Service (`src/services/databaseService.js`)
- Generic database operations (CRUD)
- Table management utilities
- Raw SQL execution capabilities
- Schema inspection methods

### 3. Database Routes (`src/routes/databaseRoutes.js`)
- API endpoints for testing database connectivity
- Table management endpoints
- Data manipulation endpoints

### 4. Updated Services
- `testService.js` - Now includes Supabase health check in system health endpoint

## Available API Endpoints

### Health Check & Testing
- `GET /api/health` - System health including Supabase connection status
- `GET /api/database/test-connection` - Test Supabase connection specifically

### Database Management
- `GET /api/database/tables` - List all tables in the database
- `GET /api/database/tables/:tableName/schema` - Get schema for a specific table
- `POST /api/database/create-test-table` - Create a test table for demonstration

### Data Operations
- `POST /api/database/test-data` - Insert test data
- `GET /api/database/test-data` - Fetch test data
- `POST /api/database/execute-sql` - Execute raw SQL (SELECT only for safety)

## Usage Examples

### 1. Test the Connection
```bash
curl http://localhost:5000/api/database/test-connection
```

### 2. Check System Health (includes Supabase status)
```bash
curl http://localhost:5000/api/health
```

### 3. List Tables
```bash
curl http://localhost:5000/api/database/tables
```

### 4. Create Test Table
```bash
curl -X POST http://localhost:5000/api/database/create-test-table
```

### 5. Insert Test Data
```bash
curl -X POST http://localhost:5000/api/database/test-data \
  -H "Content-Type: application/json" \
  -d '{"name": "John Doe", "email": "john@example.com"}'
```

### 6. Fetch Test Data
```bash
curl http://localhost:5000/api/database/test-data
```

## Using Supabase in Your Code

### Basic Usage
```javascript
const databaseConfig = require('../config/database');

// Get Supabase client
const supabase = databaseConfig.getSupabase();

// Insert data
const { data, error } = await supabase
  .from('your_table')
  .insert({ name: 'John', email: 'john@example.com' });

// Fetch data
const { data, error } = await supabase
  .from('your_table')
  .select('*')
  .eq('id', 1);
```

### Using the Database Service
```javascript
const databaseService = require('../services/databaseService');

// Initialize service
await databaseService.initialize();

// Insert data
const result = await databaseService.insertData('users', {
  name: 'John Doe',
  email: 'john@example.com'
});

// Fetch data
const result = await databaseService.fetchData('users', 
  { email: 'john@example.com' }, 
  { limit: 10 }
);
```

## Next Steps

1. **Create Migrations**: Use Supabase CLI to create and manage database migrations
2. **Add Tables**: Create your healthcare-specific tables (patients, doctors, appointments, etc.)
3. **Implement Authentication**: Use Supabase Auth for user management
4. **Add Row Level Security**: Configure RLS policies for data security
5. **Storage Integration**: Use Supabase Storage for file uploads

## Supabase CLI Commands

```bash
# Create a new migration
npx supabase migration new create_patients_table

# Apply migrations
npx supabase db push

# Reset database
npx supabase db reset

# Generate TypeScript types
npx supabase gen types typescript --local > types/supabase.ts
```

## Troubleshooting

### Connection Issues
1. Ensure Supabase is running: `npx supabase status`
2. Check if ports are available (54321, 54322, 54323, 54324)
3. Verify environment variables in `.env` file

### Permission Issues
- Use service role key for admin operations
- Use anon key for client-side operations
- Configure RLS policies for data access control

## Security Notes

- The current configuration uses default local development keys
- In production, use proper environment-specific keys
- Implement Row Level Security (RLS) policies
- Never expose service role keys to client-side code
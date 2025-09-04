# Forms API Documentation

## Overview
This document describes the backend API endpoints for the Forms and Form Responses system in the EdHealthCare application.

## Database Schema

### Forms Table
```sql
CREATE TABLE forms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    description TEXT,
    form_type form_type DEFAULT 'Assessment',
    form_definition JSONB NOT NULL,
    workspace_id UUID REFERENCES workspaces(id) ON DELETE CASCADE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    created_by UUID, -- References users(id) - will be added when user system is implemented
    is_active BOOLEAN DEFAULT true
);
```

### Form Responses Table
```sql
CREATE TABLE form_responses (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    form_id UUID REFERENCES forms(id) ON DELETE CASCADE,
    response_data JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    submitted_by UUID, -- References users(id) - will be added when user system is implemented
    status TEXT DEFAULT 'draft'
);
```

## API Endpoints

### Forms API (`/api/forms`)

#### Create Form
- **POST** `/api/forms`
- **Body:**
```json
{
  "name": "Assessment Form",
  "description": "Patient assessment form",
  "formType": "Assessment",
  "workspaceId": "workspace-uuid",
  "formDefinition": {
    "type": "doc",
    "content": [
      {
        "id": "field_name_456",
        "type": "shortAnswer",
        "attrs": {
          "label": "Name",
          "placeholder": "Enter your answer here...",
          "required": false
        }
      }
    ],
    "editorState": {
      "isEditable": true,
      "lastUpdated": "2025-06-28T18:03:09.816Z"
    }
  },
  "createdBy": "user-uuid",
  "isActive": true
}
```

#### Get All Forms
- **GET** `/api/forms`
- **Response:** Array of form objects

#### Get Form by ID
- **GET** `/api/forms/:id`
- **Response:** Single form object

#### Update Form
- **PUT** `/api/forms/:id`
- **Body:** Partial form object with fields to update

#### Delete Form
- **DELETE** `/api/forms/:id`
- **Response:** Deleted form object

#### Search Forms
- **GET** `/api/forms/search?q=searchTerm`
- **Response:** Array of matching forms

#### Get Forms by Type
- **GET** `/api/forms/type/:type`
- **Response:** Array of forms of specified type

#### Get Forms by Workspace
- **GET** `/api/forms/workspace/:workspaceId`
- **Response:** Array of forms belonging to the specified workspace

#### Search Forms in Workspace
- **GET** `/api/forms/workspace/:workspaceId/search?q=searchTerm`
- **Response:** Array of forms matching search term within the specified workspace

#### Get Form Statistics
- **GET** `/api/forms/stats`
- **Response:** Form statistics object

### Form Responses API (`/api/form-responses`)

#### Create Form Response
- **POST** `/api/form-responses`
- **Body:**
```json
{
  "formId": "form-uuid",
  "responseData": {
    "field_name_456": {
      "value": "Ali",
      "meta": {
        "label": "Name",
        "type": "shortAnswer"
      }
    },
    "field_age_range_123": {
      "value": "Option B (20-100)",
      "meta": {
        "label": "Age Range",
        "type": "bulletList"
      }
    }
  },
  "submittedBy": "user-uuid",
  "status": "draft"
}
```

#### Get All Form Responses
- **GET** `/api/form-responses`
- **Response:** Array of form response objects

#### Get Form Response by ID
- **GET** `/api/form-responses/:id`
- **Response:** Single form response object

#### Get Form Responses by Form ID
- **GET** `/api/form-responses/form/:formId`
- **Response:** Array of responses for specific form

#### Get Form Responses by Status
- **GET** `/api/form-responses/status/:status`
- **Response:** Array of responses with specific status

#### Get Form Responses by User
- **GET** `/api/form-responses/user/:userId`
- **Response:** Array of responses submitted by specific user

#### Update Form Response
- **PUT** `/api/form-responses/:id`
- **Body:** Partial response object with fields to update

#### Submit Form Response
- **PUT** `/api/form-responses/:id/submit`
- **Response:** Updated response with status changed to 'submitted'

#### Delete Form Response
- **DELETE** `/api/form-responses/:id`
- **Response:** Deleted response object

#### Get Form Response Statistics
- **GET** `/api/form-responses/stats?formId=optional-form-uuid`
- **Response:** Response statistics object

## Data Formats

### Form Definition Format
The `form_definition` field stores the complete form structure as JSONB:

```json
{
  "type": "doc",
  "content": [
    {
      "id": "field_name_456",
      "type": "shortAnswer",
      "attrs": {
        "label": "Name",
        "placeholder": "Enter your answer here...",
        "required": false
      }
    },
    {
      "id": "field_age_label_789",
      "type": "paragraph",
      "content": [
        { "type": "text", "text": "Age:" }
      ]
    },
    {
      "id": "field_age_range_123",
      "type": "bulletList",
      "attrs": {
        "tight": true
      },
      "content": [
        {
          "type": "listItem",
          "content": [
            { "type": "paragraph", "content": [{ "type": "text", "text": "option A (0-20)" }] }
          ]
        },
        {
          "type": "listItem",
          "content": [
            { "type": "paragraph", "content": [{ "type": "text", "text": "Option B (20-100)" }] }
          ]
        }
      ]
    }
  ],
  "editorState": {
    "isEditable": true,
    "lastUpdated": "2025-06-28T18:03:09.816Z"
  }
}
```

### Response Data Format
The `response_data` field stores user responses as JSONB:

```json
{
  "field_name_456": {
    "value": "Ali",
    "meta": {
      "label": "Name",
      "type": "shortAnswer"
    }
  },
  "field_age_range_123": {
    "value": "Option B (20-100)",
    "meta": {
      "label": "Age Range",
      "type": "bulletList"
    }
  }
}
```

## Response Format
All API endpoints return responses in the following format:

### Success Response
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* response data */ },
  "count": 10 // for list endpoints
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

## Migration Files
The following migration files have been created:
1. `20250628180000_create_forms_table.sql` - Creates the forms table with indexes and triggers
2. `20250628180001_create_form_responses_table.sql` - Creates the form_responses table with indexes and triggers

## Files Created
- **Migration Files:**
  - `supabase/migrations/20250628180000_create_forms_table.sql`
  - `supabase/migrations/20250628180001_create_form_responses_table.sql`

- **Services:**
  - `src/services/formService.js`
  - `src/services/formResponseService.js`

- **Controllers:**
  - `src/controllers/formController.js`
  - `src/controllers/formResponseController.js`

- **Routes:**
  - `src/routes/formRoutes.js`
  - `src/routes/formResponseRoutes.js`

- **Updated Files:**
  - `src/routes/index.js` - Added new route imports and endpoints

## Usage Examples

### Creating a Form
```javascript
const response = await fetch('/api/forms', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    name: 'Patient Assessment',
    description: 'Initial patient assessment form',
    workspaceId: 'workspace-uuid',
    formDefinition: {
      type: 'doc',
      content: [/* form fields */]
    }
  })
});
```

### Getting Forms for a Workspace
```javascript
const response = await fetch('/api/forms/workspace/workspace-uuid');
const forms = await response.json();
```

### Searching Forms in a Workspace
```javascript
const response = await fetch('/api/forms/workspace/workspace-uuid/search?q=assessment');
const searchResults = await response.json();
```

### Submitting a Response
```javascript
const response = await fetch('/api/form-responses', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    formId: 'form-uuid',
    responseData: {
      'field_id': {
        value: 'user response',
        meta: {
          label: 'Field Label',
          type: 'shortAnswer'
        }
      }
    }
  })
});
```

## Next Steps
1. Run the migration files to create the database tables
2. Test the API endpoints using a tool like Postman or curl
3. Integrate with the frontend form builder and response collection components
4. Add user authentication and authorization when the user system is implemented
5. Add validation rules and business logic as needed
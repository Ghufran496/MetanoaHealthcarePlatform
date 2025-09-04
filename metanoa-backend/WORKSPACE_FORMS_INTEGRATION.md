# Workspace-Forms Integration Summary

## Overview
I have successfully updated the forms system to properly handle the relationship between forms and workspaces. Forms now belong to specific workspaces, and you can fetch forms based on the selected workspace.

## Key Changes Made

### 1. Database Schema Updates

#### Forms Table Migration Updated
- **File**: `supabase/migrations/20250628180000_create_forms_table.sql`
- **Changes**:
  - Added `workspace_id UUID REFERENCES public.workspaces(id) ON DELETE CASCADE NOT NULL`
  - Added index on `workspace_id` for better performance
  - Forms are now required to belong to a workspace
  - Cascade delete: when a workspace is deleted, all its forms are deleted

### 2. Service Layer Updates

#### Form Service (`src/services/formService.js`)
- **New Methods**:
  - `getFormsByWorkspace(workspaceId)` - Get all forms for a specific workspace
  - `searchFormsInWorkspace(workspaceId, searchTerm)` - Search forms within a workspace
- **Updated Methods**:
  - `createForm()` - Now requires and validates `workspaceId`
  - All transformation methods now include `workspaceId` in response
- **Validation**: Ensures workspace exists before creating forms

#### Workspace Service (`src/services/workspaceService.js`)
- **New Method**:
  - `getWorkspaceWithForms(workspaceId)` - Get workspace details including all its forms

### 3. Controller Layer Updates

#### Form Controller (`src/controllers/formController.js`)
- **New Methods**:
  - `getFormsByWorkspace()` - Handle requests for workspace-specific forms
  - `searchFormsInWorkspace()` - Handle search within workspace
- **Updated Methods**:
  - `createForm()` - Now requires `workspaceId` in request body

#### Workspace Controller (`src/controllers/workspaceController.js`)
- **New Method**:
  - `getWorkspaceWithForms()` - Return workspace with all its forms included

### 4. Routes Updates

#### Form Routes (`src/routes/formRoutes.js`)
- **New Routes**:
  - `GET /api/forms/workspace/:workspaceId` - Get forms by workspace
  - `GET /api/forms/workspace/:workspaceId/search` - Search forms in workspace

#### Workspace Routes (`src/routes/workspaceRoutes.js`)
- **New Route**:
  - `GET /api/workspaces/:id/with-forms` - Get workspace with forms

#### Main Routes Index (`src/routes/index.js`)
- Updated to include all new endpoints in the available routes list

## New API Endpoints

### Workspace-Specific Form Endpoints

1. **Get Forms by Workspace**
   ```
   GET /api/forms/workspace/:workspaceId
   ```
   - Returns all forms belonging to the specified workspace
   - Validates workspace exists
   - Orders by creation date (newest first)

2. **Search Forms in Workspace**
   ```
   GET /api/forms/workspace/:workspaceId/search?q=searchTerm
   ```
   - Search forms within a specific workspace
   - Searches in form name and description
   - Returns empty array if no matches

3. **Get Workspace with Forms**
   ```
   GET /api/workspaces/:id/with-forms
   ```
   - Returns workspace details including all its forms
   - Useful for dashboard views showing workspace and its forms

## Updated Request/Response Formats

### Creating a Form (Updated)
```json
{
  "name": "Assessment Form",
  "description": "Patient assessment form",
  "formType": "Assessment",
  "workspaceId": "workspace-uuid",  // ← Now required
  "formDefinition": { /* form structure */ },
  "createdBy": "user-uuid",
  "isActive": true
}
```

### Form Response Format (Updated)
```json
{
  "id": "form-uuid",
  "name": "Assessment Form",
  "description": "Patient assessment form",
  "formType": "Assessment",
  "workspaceId": "workspace-uuid",  // ← Now included
  "formDefinition": { /* form structure */ },
  "createdBy": "user-uuid",
  "isActive": true,
  "createdAt": "2025-06-28T18:03:09.816Z",
  "updatedAt": "2025-06-28T18:03:09.816Z"
}
```

## Usage Examples

### 1. Create a Form for a Workspace
```javascript
const response = await fetch('/api/forms', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    name: 'Patient Assessment',
    workspaceId: 'workspace-123',
    formDefinition: { /* form structure */ }
  })
});
```

### 2. Get All Forms for a Workspace
```javascript
const response = await fetch('/api/forms/workspace/workspace-123');
const { data: forms } = await response.json();
```

### 3. Search Forms in a Workspace
```javascript
const response = await fetch('/api/forms/workspace/workspace-123/search?q=assessment');
const { data: searchResults } = await response.json();
```

### 4. Get Workspace with All Its Forms
```javascript
const response = await fetch('/api/workspaces/workspace-123/with-forms');
const { data: workspaceWithForms } = await response.json();
// workspaceWithForms.forms contains all forms for this workspace
```

## Database Relationships

```
workspaces (1) ←→ (many) forms ←→ (many) form_responses
```

- One workspace can have many forms
- One form belongs to exactly one workspace
- When a workspace is deleted, all its forms are automatically deleted (CASCADE)
- When a form is deleted, all its responses are automatically deleted (CASCADE)

## Frontend Integration Points

### Dashboard View
- Use `GET /api/workspaces/:id/with-forms` to get workspace and its forms in one call
- Display forms grouped by workspace

### Form Builder
- When creating forms, always include the current workspace ID
- Use `GET /api/forms/workspace/:workspaceId` to show forms for selected workspace

### Form Management
- Filter forms by workspace using the workspace-specific endpoints
- Search within workspace context for better UX

## Migration Instructions

1. **Run the updated migration**:
   ```sql
   -- The migration file has been updated to include workspace_id
   -- Run: supabase db reset (if in development)
   -- Or apply the migration manually in production
   ```

2. **Update existing forms** (if any):
   ```sql
   -- If you have existing forms without workspace_id, you'll need to assign them
   UPDATE forms SET workspace_id = 'default-workspace-id' WHERE workspace_id IS NULL;
   ```

3. **Frontend Updates Needed**:
   - Update form creation to include `workspaceId`
   - Update form listing to use workspace-specific endpoints
   - Update form search to use workspace context

## Error Handling

- **404**: Workspace not found when trying to create/fetch forms
- **400**: Missing `workspaceId` when creating forms
- **500**: Database errors with proper error messages

All endpoints return consistent error format:
```json
{
  "success": false,
  "message": "Error description",
  "error": "Detailed error message"
}
```

## Next Steps

1. Run the database migrations
2. Test the new endpoints
3. Update frontend to use workspace-specific form endpoints
4. Implement workspace selection in the UI
5. Update form creation flow to include workspace context
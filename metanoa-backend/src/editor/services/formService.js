const databaseService = require('./databaseService');

class FormService {
  constructor() {
    this.tableName = 'forms';
  }

  // Create a new form
  async createForm(formData) {
    try {
      const { name, description, formType = 'Assessment', formDefinition, formHtml, workspaceId, createdBy, isActive = true } = formData;

      if (!name || name.trim() === '') {
        throw new Error('Form name is required');
      }

      if (!formDefinition) {
        throw new Error('Form definition is required');
      }

      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }

      // Validate that the workspace exists
      const workspaceResult = await databaseService.fetchData('workspaces', { id: workspaceId });
      if (!workspaceResult.success || workspaceResult.data.length === 0) {
        throw new Error('Workspace not found');
      }

      // Validate form definition structure
      if (typeof formDefinition !== 'object' || !formDefinition.type || !formDefinition.content) {
        throw new Error('Invalid form definition structure');
      }

      const formToCreate = {
        name: name.trim(),
        description: description || null,
        form_type: formType,
        form_definition: formDefinition,
        form_html: formHtml || null,
        workspace_id: workspaceId,
        created_by: createdBy || null,
        is_active: isActive
      };

      const result = await databaseService.insertData(this.tableName, formToCreate);

      if (!result.success) {
        throw new Error(result.error || 'Failed to create form');
      }

      return {
        success: true,
        data: result.data[0],
        message: 'Form created successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create form',
        error: error.message
      };
    }
  }

  // Get all forms
  async getAllForms() {
    try {
      const result = await databaseService.fetchData(
        this.tableName,
        {}, // No filters - get all forms
        {
          orderBy: {
            column: 'created_at',
            ascending: false // Most recent first
          }
        }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch forms');
      }

      // Transform the data to match frontend expectations
      const transformedData = result.data.map(form => ({
        id: form.id,
        name: form.name,
        description: form.description,
        formType: form.form_type,
        formDefinition: form.form_definition,
        formHtml: form.form_html,
        workspaceId: form.workspace_id,
        createdBy: form.created_by,
        isActive: form.is_active,
        createdAt: form.created_at,
        updatedAt: form.updated_at
      }));

      return {
        success: true,
        data: transformedData,
        count: result.count,
        message: 'Forms fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch forms',
        error: error.message
      };
    }
  }

  // Get a specific form by ID
  async getFormById(formId) {
    try {
      if (!formId) {
        throw new Error('Form ID is required');
      }

      const result = await databaseService.fetchData(
        this.tableName,
        { id: formId }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch form');
      }

      if (result.data.length === 0) {
        return {
          success: false,
          message: 'Form not found',
          error: 'No form found with the provided ID'
        };
      }

      const form = result.data[0];
      const transformedData = {
        id: form.id,
        name: form.name,
        description: form.description,
        formType: form.form_type,
        formDefinition: form.form_definition,
        formHtml: form.form_html,
        workspaceId: form.workspace_id,
        createdBy: form.created_by,
        isActive: form.is_active,
        createdAt: form.created_at,
        updatedAt: form.updated_at
      };

      return {
        success: true,
        data: transformedData,
        message: 'Form fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch form',
        error: error.message
      };
    }
  }

  // Update a form
  async updateForm(formId, updateData) {
    try {
      if (!formId) {
        throw new Error('Form ID is required');
      }

      const allowedFields = ['name', 'description', 'form_type', 'form_definition', 'form_html', 'is_active'];
      const filteredUpdateData = {};

      // Only allow specific fields to be updated
      Object.keys(updateData).forEach(key => {
        const dbKey = key === 'formType' ? 'form_type' : 
                     key === 'formDefinition' ? 'form_definition' :
                     key === 'formHtml' ? 'form_html' :
                     key === 'isActive' ? 'is_active' : key;
        
        if (allowedFields.includes(dbKey) && updateData[key] !== undefined) {
          filteredUpdateData[dbKey] = updateData[key];
        }
      });

      if (Object.keys(filteredUpdateData).length === 0) {
        throw new Error('No valid fields provided for update');
      }

      // Validate name if provided
      if (filteredUpdateData.name && filteredUpdateData.name.trim() === '') {
        throw new Error('Form name cannot be empty');
      }

      if (filteredUpdateData.name) {
        filteredUpdateData.name = filteredUpdateData.name.trim();
      }

      // Validate form definition if provided
      if (filteredUpdateData.form_definition) {
        if (typeof filteredUpdateData.form_definition !== 'object' || 
            !filteredUpdateData.form_definition.type || 
            !filteredUpdateData.form_definition.content) {
          throw new Error('Invalid form definition structure');
        }
      }

      const result = await databaseService.updateData(
        this.tableName,
        { id: formId },
        filteredUpdateData
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to update form');
      }

      if (result.data.length === 0) {
        return {
          success: false,
          message: 'Form not found',
          error: 'No form found with the provided ID'
        };
      }

      const form = result.data[0];
      const transformedData = {
        id: form.id,
        name: form.name,
        description: form.description,
        formType: form.form_type,
        formDefinition: form.form_definition,
        formHtml: form.form_html,
        workspaceId: form.workspace_id,
        createdBy: form.created_by,
        isActive: form.is_active,
        createdAt: form.created_at,
        updatedAt: form.updated_at
      };

      return {
        success: true,
        data: transformedData,
        message: 'Form updated successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update form',
        error: error.message
      };
    }
  }

  // Delete a form
  async deleteForm(formId) {
      try {
        if (!formId) {
          throw new Error('Form ID is required');
        }
  
        const result = await databaseService.updateData(
          this.tableName,
          { id: formId },
          { is_deleted: true }
        );
  
        if (!result.success) {
          throw new Error(result.error || 'Failed to delete form');
        }
  
        if (result.data.length === 0) {
          return {
            success: false,
            message: 'Form not found',
            error: 'No form found with the provided ID'
          };
        }
  
        return {
          success: true,
          data: result.data[0],
          message: 'Form deleted successfully'
        };
      } catch (error) {
        return {
          success: false,
          message: 'Failed to delete form',
          error: error.message
        };
      }
  }

  // Search forms by name
  async searchForms(searchTerm) {
    try {
      if (!searchTerm || searchTerm.trim() === '') {
        // If no search term, return all forms
        return await this.getAllForms();
      }

      const allForms = await this.getAllForms();
      
      if (!allForms.success) {
        return allForms;
      }

      const filteredForms = allForms.data.filter(form =>
        form.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (form.description && form.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );

      return {
        success: true,
        data: filteredForms,
        count: filteredForms.length,
        message: `Found ${filteredForms.length} forms matching "${searchTerm}"`
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to search forms',
        error: error.message
      };
    }
  }

  // Get forms by type
  async getFormsByType(formType) {
    try {
      const result = await databaseService.fetchData(
        this.tableName,
        { form_type: formType },
        {
          orderBy: {
            column: 'created_at',
            ascending: false
          }
        }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch forms by type');
      }

      const transformedData = result.data.map(form => ({
        id: form.id,
        name: form.name,
        description: form.description,
        formType: form.form_type,
        formDefinition: form.form_definition,
        formHtml: form.form_html,
        workspaceId: form.workspace_id,
        createdBy: form.created_by,
        isActive: form.is_active,
        createdAt: form.created_at,
        updatedAt: form.updated_at
      }));

      return {
        success: true,
        data: transformedData,
        count: result.count,
        message: `Forms of type ${formType} fetched successfully`
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch forms by type',
        error: error.message
      };
    }
  }

  // Get forms by workspace ID
  async getFormsByWorkspace(workspaceId) {
    try {
      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }

      // Validate that the workspace exists
      const workspaceResult = await databaseService.fetchData('workspaces', { id: workspaceId });
      if (!workspaceResult.success || workspaceResult.data.length === 0) {
        throw new Error('Workspace not found');
      }

      const result = await databaseService.fetchData(
        this.tableName,
        { workspace_id: workspaceId, is_deleted:false },
        {
          orderBy: {
            column: 'created_at',
            ascending: false
          }
        }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch forms by workspace');
      }

      const transformedData = result.data.map(form => ({
        id: form.id,
        name: form.name,
        description: form.description,
        formType: form.form_type,
        formDefinition: form.form_definition,
        formHtml: form.form_html,
        workspaceId: form.workspace_id,
        createdBy: form.created_by,
        isActive: form.is_active,
        createdAt: form.created_at,
        updatedAt: form.updated_at
      }));

      return {
        success: true,
        data: transformedData,
        count: result.count,
        message: `Forms for workspace ${workspaceId} fetched successfully`
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch forms by workspace',
        error: error.message
      };
    }
  }

  // Search forms within a specific workspace
  async searchFormsInWorkspace(workspaceId, searchTerm) {
    try {
      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }

      // Get all forms for the workspace first
      const workspaceForms = await this.getFormsByWorkspace(workspaceId);
      
      if (!workspaceForms.success) {
        return workspaceForms;
      }

      if (!searchTerm || searchTerm.trim() === '') {
        // If no search term, return all forms for the workspace
        return workspaceForms;
      }

      const filteredForms = workspaceForms.data.filter(form =>
        form.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (form.description && form.description.toLowerCase().includes(searchTerm.toLowerCase()))
      );

      return {
        success: true,
        data: filteredForms,
        count: filteredForms.length,
        message: `Found ${filteredForms.length} forms matching "${searchTerm}" in workspace ${workspaceId}`
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to search forms in workspace',
        error: error.message
      };
    }
  }

  // Get form statistics
  async getFormStats() {
    try {
      const result = await databaseService.fetchData(this.tableName);

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch form statistics');
      }

      const totalForms = result.count;
      const activeForms = result.data.filter(f => f.is_active).length;
      const inactiveForms = totalForms - activeForms;
      
      // Count by form type
      const formTypeStats = result.data.reduce((acc, form) => {
        acc[form.form_type] = (acc[form.form_type] || 0) + 1;
        return acc;
      }, {});

      return {
        success: true,
        data: {
          total: totalForms,
          active: activeForms,
          inactive: inactiveForms,
          byType: formTypeStats,
          lastCreated: result.data.length > 0 ? result.data[0].created_at : null
        },
        message: 'Form statistics fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch form statistics',
        error: error.message
      };
    }
  }
}

module.exports = new FormService();
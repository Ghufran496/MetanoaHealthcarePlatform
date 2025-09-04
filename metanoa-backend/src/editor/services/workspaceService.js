const databaseService = require('./databaseService');

class WorkspaceService {
  constructor() {
    this.tableName = 'workspaces';
  }

  // Create a new workspace
  async createWorkspace(workspaceData) {
    try {
      const { title, url = '#', is_active = false } = workspaceData;

      if (!title || title.trim() === '') {
        throw new Error('Workspace title is required');
      }

      const workspaceToCreate = {
        title: title.trim(),
        url,
        is_active
      };

      const result = await databaseService.insertData(this.tableName, workspaceToCreate);

      if (!result.success) {
        throw new Error(result.error || 'Failed to create workspace');
      }

      return {
        success: true,
        data: result.data[0], // Return the created workspace
        message: 'Workspace created successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create workspace',
        error: error.message
      };
    }
  }

  // Get all workspaces
  async getAllWorkspaces() {
    try {
      const result = await databaseService.fetchData(
        this.tableName,
        {}, // No filters - get all workspaces
        {
          orderBy: {
            column: 'created_at',
            ascending: false // Most recent first
          }
        }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch workspaces');
      }

      // Transform the data to match frontend expectations
      const transformedData = result.data.map(workspace => ({
        id: workspace.id,
        title: workspace.title,
        url: workspace.url,
        isActive: workspace.is_active,
        forms: [], // Forms will be handled separately
        createdAt: workspace.created_at,
        updatedAt: workspace.updated_at
      }));

      return {
        success: true,
        data: transformedData,
        count: result.count,
        message: 'Workspaces fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch workspaces',
        error: error.message
      };
    }
  }

  // Get a specific workspace by ID
  async getWorkspaceById(workspaceId) {
    try {
      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }

      const result = await databaseService.fetchData(
        this.tableName,
        { id: workspaceId }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch workspace');
      }

      if (result.data.length === 0) {
        return {
          success: false,
          message: 'Workspace not found',
          error: 'No workspace found with the provided ID'
        };
      }

      const workspace = result.data[0];
      const transformedData = {
        id: workspace.id,
        title: workspace.title,
        url: workspace.url,
        isActive: workspace.is_active,
        forms: [], // Forms will be handled separately
        createdAt: workspace.created_at,
        updatedAt: workspace.updated_at
      };

      return {
        success: true,
        data: transformedData,
        message: 'Workspace fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch workspace',
        error: error.message
      };
    }
  }

  // Get workspace with its forms
  async getWorkspaceWithForms(workspaceId) {
    try {
      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }

      // Get workspace details
      const workspaceResult = await this.getWorkspaceById(workspaceId);
      if (!workspaceResult.success) {
        return workspaceResult;
      }

      // Get forms for this workspace
      const formService = require('./formService');
      const formsResult = await formService.getFormsByWorkspace(workspaceId);
      
      const workspace = workspaceResult.data;
      workspace.forms = formsResult.success ? formsResult.data : [];

      return {
        success: true,
        data: workspace,
        message: 'Workspace with forms fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch workspace',
        error: error.message
      };
    }
  }

  // Update a workspace
  async updateWorkspace(workspaceId, updateData) {
    try {
      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }

      const allowedFields = ['title', 'url', 'is_active'];
      const filteredUpdateData = {};

      // Only allow specific fields to be updated
      Object.keys(updateData).forEach(key => {
        if (allowedFields.includes(key) && updateData[key] !== undefined) {
          filteredUpdateData[key] = updateData[key];
        }
      });

      if (Object.keys(filteredUpdateData).length === 0) {
        throw new Error('No valid fields provided for update');
      }

      // Validate title if provided
      if (filteredUpdateData.title && filteredUpdateData.title.trim() === '') {
        throw new Error('Workspace title cannot be empty');
      }

      if (filteredUpdateData.title) {
        filteredUpdateData.title = filteredUpdateData.title.trim();
      }

      const result = await databaseService.updateData(
        this.tableName,
        { id: workspaceId },
        filteredUpdateData
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to update workspace');
      }

      if (result.data.length === 0) {
        return {
          success: false,
          message: 'Workspace not found',
          error: 'No workspace found with the provided ID'
        };
      }

      const workspace = result.data[0];
      const transformedData = {
        id: workspace.id,
        title: workspace.title,
        url: workspace.url,
        isActive: workspace.is_active,
        forms: [], // Forms will be handled separately
        createdAt: workspace.created_at,
        updatedAt: workspace.updated_at
      };

      return {
        success: true,
        data: transformedData,
        message: 'Workspace updated successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update workspace',
        error: error.message
      };
    }
  }

  // Delete a workspace
  async deleteWorkspace(workspaceId) {
    try {
      if (!workspaceId) {
        throw new Error('Workspace ID is required');
      }

      const result = await databaseService.deleteData(
        this.tableName,
        { id: workspaceId }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to delete workspace');
      }

      if (result.data.length === 0) {
        return {
          success: false,
          message: 'Workspace not found',
          error: 'No workspace found with the provided ID'
        };
      }

      return {
        success: true,
        data: result.data[0],
        message: 'Workspace deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to delete workspace',
        error: error.message
      };
    }
  }

  // Search workspaces by title
  async searchWorkspaces(searchTerm) {
    try {
      if (!searchTerm || searchTerm.trim() === '') {
        // If no search term, return all workspaces
        return await this.getAllWorkspaces();
      }

      // For now, we'll use a simple approach. In a real app, you might want to use full-text search
      const allWorkspaces = await this.getAllWorkspaces();
      
      if (!allWorkspaces.success) {
        return allWorkspaces;
      }

      const filteredWorkspaces = allWorkspaces.data.filter(workspace =>
        workspace.title.toLowerCase().includes(searchTerm.toLowerCase())
      );

      return {
        success: true,
        data: filteredWorkspaces,
        count: filteredWorkspaces.length,
        message: `Found ${filteredWorkspaces.length} workspaces matching "${searchTerm}"`
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to search workspaces',
        error: error.message
      };
    }
  }

  // Get workspace statistics
  async getWorkspaceStats() {
    try {
      const result = await databaseService.fetchData(this.tableName);

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch workspace statistics');
      }

      const totalWorkspaces = result.count;
      const activeWorkspaces = result.data.filter(w => w.is_active).length;
      const inactiveWorkspaces = totalWorkspaces - activeWorkspaces;

      return {
        success: true,
        data: {
          total: totalWorkspaces,
          active: activeWorkspaces,
          inactive: inactiveWorkspaces,
          lastCreated: result.data.length > 0 ? result.data[0].created_at : null
        },
        message: 'Workspace statistics fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch workspace statistics',
        error: error.message
      };
    }
  }
}

module.exports = new WorkspaceService();
const workspaceService = require('../services/workspaceService');

class WorkspaceController {
  // Create a new workspace
  async createWorkspace(req, res) {
    try {
      const { title, url, isActive } = req.body;

      if (!title) {
        return res.status(400).json({
          success: false,
          message: 'Workspace title is required',
          error: 'Missing required field: title'
        });
      }

      const workspaceData = {
        title,
        url: url || '#',
        is_active: isActive || false
      };

      const result = await workspaceService.createWorkspace(workspaceData);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }

      res.status(201).json({
        success: true,
        message: result.message,
        data: result.data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error while creating workspace',
        error: error.message
      });
    }
  }

  // Get all workspaces
  async getAllWorkspaces(req, res) {
    try {
      const result = await workspaceService.getAllWorkspaces();

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }

      res.json({
        success: true,
        message: result.message,
        data: result.data,
        count: result.count
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error while fetching workspaces',
        error: error.message
      });
    }
  }

  // Get a specific workspace by ID
  async getWorkspaceById(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Workspace ID is required',
          error: 'Missing workspace ID in request parameters'
        });
      }

      const result = await workspaceService.getWorkspaceById(id);

      if (!result.success) {
        const statusCode = result.message.includes('not found') ? 404 : 500;
        return res.status(statusCode).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }

      res.json({
        success: true,
        message: result.message,
        data: result.data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error while fetching workspace',
        error: error.message
      });
    }
  }

  // Get workspace with its forms
  async getWorkspaceWithForms(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Workspace ID is required',
          error: 'Missing workspace ID in request parameters'
        });
      }

      const result = await workspaceService.getWorkspaceWithForms(id);

      if (!result.success) {
        const statusCode = result.message.includes('not found') ? 404 : 500;
        return res.status(statusCode).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }

      res.json({
        success: true,
        message: result.message,
        data: result.data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error while fetching workspace with forms',
        error: error.message
      });
    }
  }

  // Update a workspace
  async updateWorkspace(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Workspace ID is required',
          error: 'Missing workspace ID in request parameters'
        });
      }

      if (!updateData || Object.keys(updateData).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Update data is required',
          error: 'No update data provided in request body'
        });
      }

      // Convert frontend field names to backend field names
      const backendUpdateData = {};
      if (updateData.title !== undefined) backendUpdateData.title = updateData.title;
      if (updateData.url !== undefined) backendUpdateData.url = updateData.url;
      if (updateData.isActive !== undefined) backendUpdateData.is_active = updateData.isActive;

      const result = await workspaceService.updateWorkspace(id, backendUpdateData);

      if (!result.success) {
        const statusCode = result.message.includes('not found') ? 404 : 400;
        return res.status(statusCode).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }

      res.json({
        success: true,
        message: result.message,
        data: result.data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error while updating workspace',
        error: error.message
      });
    }
  }

  // Delete a workspace
  async deleteWorkspace(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Workspace ID is required',
          error: 'Missing workspace ID in request parameters'
        });
      }

      const result = await workspaceService.deleteWorkspace(id);

      if (!result.success) {
        const statusCode = result.message.includes('not found') ? 404 : 500;
        return res.status(statusCode).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }

      res.json({
        success: true,
        message: result.message,
        data: result.data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error while deleting workspace',
        error: error.message
      });
    }
  }

  // Search workspaces
  async searchWorkspaces(req, res) {
    try {
      const { q: searchTerm } = req.query;

      const result = await workspaceService.searchWorkspaces(searchTerm);

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }

      res.json({
        success: true,
        message: result.message,
        data: result.data,
        count: result.count,
        searchTerm: searchTerm || ''
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error while searching workspaces',
        error: error.message
      });
    }
  }

  // Get workspace statistics
  async getWorkspaceStats(req, res) {
    try {
      const result = await workspaceService.getWorkspaceStats();

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }

      res.json({
        success: true,
        message: result.message,
        data: result.data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error while fetching workspace statistics',
        error: error.message
      });
    }
  }
}

module.exports = new WorkspaceController();
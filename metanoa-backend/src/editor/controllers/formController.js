const formService = require('../services/formService');
const formResponseService = require('../services/formResponseService');

class FormController {
  // Create a new form
  async createForm(req, res) {
    try {
      const { name, description, formType, formDefinition, formHtml, workspaceId, createdBy, isActive } = req.body;

      if (!name) {
        return res.status(400).json({
          success: false,
          message: 'Form name is required',
          error: 'Missing required field: name'
        });
      }

      if (!formDefinition) {
        return res.status(400).json({
          success: false,
          message: 'Form definition is required',
          error: 'Missing required field: formDefinition'
        });
      }

      if (!workspaceId) {
        return res.status(400).json({
          success: false,
          message: 'Workspace ID is required',
          error: 'Missing required field: workspaceId'
        });
      }

      const formData = {
        name,
        description,
        formType: formType || 'Assessment',
        formDefinition,
        formHtml,
        workspaceId,
        createdBy,
        isActive: isActive !== undefined ? isActive : true
      };

      const result = await formService.createForm(formData);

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
        message: 'Internal server error while creating form',
        error: error.message
      });
    }
  }

  // Get all forms
  async getAllForms(req, res) {
    try {
      const result = await formService.getAllForms();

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
        message: 'Internal server error while fetching forms',
        error: error.message
      });
    }
  }

  // Get a specific form by ID
  async getFormById(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Form ID is required',
          error: 'Missing form ID in request parameters'
        });
      }

      const result = await formService.getFormById(id);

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
        message: 'Internal server error while fetching form',
        error: error.message
      });
    }
  }

  // Update a form
  async updateForm(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Form ID is required',
          error: 'Missing form ID in request parameters'
        });
      }

      if (!updateData || Object.keys(updateData).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Update data is required',
          error: 'No update data provided in request body'
        });
      }

      const result = await formService.updateForm(id, updateData);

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
        message: 'Internal server error while updating form',
        error: error.message
      });
    }
  }

  // Delete a form
  async deleteForm(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Form ID is required',
          error: 'Missing form ID in request parameters'
        });
      }

      const result = await formService.deleteForm(id);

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
        message: 'Internal server error while deleting form',
        error: error.message
      });
    }
  }

  // Search forms
  async searchForms(req, res) {
    try {
      const { q: searchTerm } = req.query;

      const result = await formService.searchForms(searchTerm);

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
        message: 'Internal server error while searching forms',
        error: error.message
      });
    }
  }

  // Get forms by type
  async getFormsByType(req, res) {
    try {
      const { type } = req.params;

      if (!type) {
        return res.status(400).json({
          success: false,
          message: 'Form type is required',
          error: 'Missing form type in request parameters'
        });
      }

      const result = await formService.getFormsByType(type);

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
        message: 'Internal server error while fetching forms by type',
        error: error.message
      });
    }
  }

  // Get forms by workspace
  async getFormsByWorkspace(req, res) {
    try {
      const { workspaceId } = req.params;

      if (!workspaceId) {
        return res.status(400).json({
          success: false,
          message: 'Workspace ID is required',
          error: 'Missing workspace ID in request parameters'
        });
      }

      const result = await formService.getFormsByWorkspace(workspaceId);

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
        data: result.data,
        count: result.count
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error while fetching forms by workspace',
        error: error.message
      });
    }
  }

  // Search forms within a workspace
  async searchFormsInWorkspace(req, res) {
    try {
      const { workspaceId } = req.params;
      const { q: searchTerm } = req.query;

      if (!workspaceId) {
        return res.status(400).json({
          success: false,
          message: 'Workspace ID is required',
          error: 'Missing workspace ID in request parameters'
        });
      }

      const result = await formService.searchFormsInWorkspace(workspaceId, searchTerm);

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
        data: result.data,
        count: result.count,
        searchTerm: searchTerm || '',
        workspaceId: workspaceId
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error while searching forms in workspace',
        error: error.message
      });
    }
  }

  // Submit a form response
  async submitFormResponse(req, res) {
    try {
      const { id: formId } = req.params;
      const { responses, submitterInfo } = req.body;

      if (!formId) {
        return res.status(400).json({
          success: false,
          message: 'Form ID is required',
          error: 'Missing form ID in request parameters'
        });
      }

      if (!responses) {
        return res.status(400).json({
          success: false,
          message: 'Form responses are required',
          error: 'Missing responses in request body'
        });
      }

      // Verify the form exists
      const formResult = await formService.getFormById(formId);
      if (!formResult.success) {
        return res.status(404).json({
          success: false,
          message: 'Form not found',
          error: 'The specified form does not exist'
        });
      }

      // Create the form response
      const responseData = {
        formId: formId,
        responseData: responses,
        submittedBy: submitterInfo?.userId || null,
        status: 'submitted'
      };

      const result = await formResponseService.createFormResponse(responseData);

      if (!result.success) {
        return res.status(400).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }

      res.status(201).json({
        success: true,
        message: 'Form response submitted successfully',
        data: result.data
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error while submitting form response',
        error: error.message
      });
    }
  }

  // Get form statistics
  async getFormStats(req, res) {
    try {
      const result = await formService.getFormStats();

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
        message: 'Internal server error while fetching form statistics',
        error: error.message
      });
    }
  }
}

module.exports = new FormController();
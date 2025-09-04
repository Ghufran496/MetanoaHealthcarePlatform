const formResponseService = require('../services/formResponseService');
const { supabase } = require('../../supabaseClient');

class FormResponseController {
  // Create a new form response
  async createFormResponse(req, res) {
    try {
      const { formId, responseData, submittedBy, status, patientId } = req.body;
      
      // Get clinic_id from authenticated user instead of hard-coding
      const clinicId = req.user?.clinic_id || req.user?.dept_clinic_id;
      
      if (!formId) {
        return res.status(400).json({
          success: false,
          message: 'Form ID is required',
          error: 'Missing required field: formId'
        });
      }

      if (!responseData) {
        return res.status(400).json({
          success: false,
          message: 'Response data is required',
          error: 'Missing required field: responseData'
        });
      }

      const PATIENT_FORM_ID = 'cc724821-c8ad-4e21-98e5-a8db838665c5'; 
      let result;
      if (formId === PATIENT_FORM_ID) {
        // Handle patient creation
        if (!clinicId) {
          return res.status(400).json({
            success: false,
            message: 'User is not associated with a clinic',
            error: 'Missing clinic association for authenticated user'
          });
        }

        // Add authentication context logging
        console.log('User context for patient creation:', {
          userId: req.user?.id,
          clinicId: clinicId,
          roleId: req.user?.role_id,
          deptId: req.user?.dept_id
        });

        const patientData = {
          formId,
          responseData,
          submittedBy: req.user?.id || submittedBy, // Use authenticated user ID
          clinicId,
          authenticatedUser: req.user  // Pass the authenticated user from middleware
        };

        result = await formResponseService.createPatientFromFormResponse(patientData);
      } else {
        const responseDataObj = {
          formId,
          patientId: patientId || null,
          responseData,
          submittedBy,
          status: status || 'draft'
        };

        result = await formResponseService.createFormResponse(responseDataObj);
      }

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
        message: 'Internal server error while creating form response',
        error: error.message
      });
    }
  }

  // Get all form responses
  async getAllFormResponses(req, res) {
    try {
      const result = await formResponseService.getAllFormResponses();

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
        message: 'Internal server error while fetching form responses',
        error: error.message
      });
    }
  }

  // Get form responses by form ID
  async getFormResponsesByFormId(req, res) {
    try {
      const { formId } = req.params;

      if (!formId) {
        return res.status(400).json({
          success: false,
          message: 'Form ID is required',
          error: 'Missing form ID in request parameters'
        });
      }

      const result = await formResponseService.getFormResponsesByFormId(formId);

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
        message: 'Internal server error while fetching form responses',
        error: error.message
      });
    }
  }

  // Get a specific form response by ID
  async getFormResponseById(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Response ID is required',
          error: 'Missing response ID in request parameters'
        });
      }

      const result = await formResponseService.getFormResponseById(id);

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
        message: 'Internal server error while fetching form response',
        error: error.message
      });
    }
  }

  // Get patient data as a form submission
  async getPatientSubmissionById(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Patient ID is required',
          error: 'Missing patient ID in request parameters'
        });
      }

      // Query the patients table
      const { data: patient, error } = await supabase
        .from('patients')
        .select('*')
        .eq('id', id)
        .single();

      if (error) {
        const statusCode = error.code === 'PGRST116' ? 404 : 500;
        return res.status(statusCode).json({
          success: false,
          message: statusCode === 404 ? 'Patient not found' : 'Error fetching patient data',
          error: error.message
        });
      }

      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Patient not found',
          error: 'No patient found with the provided ID'
        });
      }

      // Format the response to match form response structure
      const formattedResponse = {
        id: `patient_${patient.id}`, // Prefix to distinguish from regular form responses
        formId: 'cc724821-c8ad-4e21-98e5-a8db838665c5', // Patient form ID
        responseData: patient.metadata || {}, // Use metadata as response data
        submittedBy: patient.created_by,
        status: 'submitted',
        createdAt: patient.created_at,
        updatedAt: patient.updated_at,
        patientData: {
          id: patient.id,
          clinic_id: patient.clinic_id,
          mrn: patient.mrn,
          name: patient.name,
          dob: patient.dob,
          gender: patient.gender,
          phone: patient.phone,
          email: patient.email
        }
      };

      res.json({
        success: true,
        message: 'Patient submission retrieved successfully',
        data: formattedResponse
      });
    } catch (error) {
      console.error('Error in getPatientSubmissionById:', error);
      res.status(500).json({
        success: false,
        message: 'Internal server error while fetching patient submission',
        error: error.message
      });
    }
  }



  

  // Update a form response
  async updateFormResponse(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Response ID is required',
          error: 'Missing response ID in request parameters'
        });
      }

      if (!updateData || Object.keys(updateData).length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Update data is required',
          error: 'No update data provided in request body'
        });
      }

      const result = await formResponseService.updateFormResponse(id, updateData, req.user);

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
        message: 'Internal server error while updating form response',
        error: error.message
      });
    }
  }

  //Update a patient submission
  async updatePatientSubmission(req, res) {
    try {
        const { id } = req.params;
        const { responseData } = req.body;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Patient ID is required',
                error: 'Missing patient ID in request parameters'
            });
        }

        if (!responseData || typeof responseData !== 'object') {
            return res.status(400).json({
                success: false,
                message: 'Response data is required and must be an object',
                error: 'Invalid or missing response data'
            });
        }

        // Parse the specific fields from responseData
        let name = null;
        let dob = null;
        let gender = null;
        let phone = null;
        let email = null;
        const metadata = {};

        // Extract known fields and put the rest in metadata
        Object.keys(responseData).forEach(fieldId => {
            const field = responseData[fieldId];
            if (!field || !field.meta || !field.meta.label) return;

            const label = field.meta.label.toLowerCase();
            const value = field.value;

            metadata[fieldId] = field;
            
            // Map known fields based on label
            if (label.includes('name')) {
                name = value;
            } else if (label.includes('dob') || label.includes('date of birth') || label.includes('birth')) {
                dob = value;
            } else if (label.includes('gender') || label.includes('sex')) {
                gender = value;
            } else if (label.includes('phone') || label.includes('mobile') || label.includes('contact')) {
                phone = value;
            } else if (label.includes('email')) {
                email = value;
            }
        });

        // Validate required fields
        if (!name) {
            return res.status(400).json({
                success: false,
                message: 'Patient name is required',
                error: 'Missing required field: name'
            });
        }

        

        

        // Update patient record
        const { data: updatedPatient, error: updateError } = await supabase
            .from('patients')
            .update({
                name: name,
                dob: dob || null,
                gender: gender || null,
                phone: phone || null,
                email: email || null,
                metadata: Object.keys(metadata).length > 0 ? metadata : null,
                updated_by: req.user.id
            })
            .eq('id', id)
            .eq('clinic_id', req.user.clinic_id) // Ensure patient belongs to user's clinic
            .select()
            .single();

        if (updateError) {
            throw new Error(updateError.message);
        }

        if (!updatedPatient) {
            return res.status(404).json({
                success: false,
                message: 'Patient not found or you do not have permission to update this patient',
                error: 'Patient not found'
            });
        }

        res.json({
            success: true,
            message: 'Patient updated successfully',
            data: updatedPatient
        });

    } catch (error) {
        console.error('Error in updatePatientSubmission:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error while updating patient',
            error: error.message
        });
    }
  }

  // Delete a form response
  async deleteFormResponse(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Response ID is required',
          error: 'Missing response ID in request parameters'
        });
      }

      const result = await formResponseService.deleteFormResponse(id);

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
        message: 'Internal server error while deleting form response',
        error: error.message
      });
    }
  }

  // Get form responses by status
  async getFormResponsesByStatus(req, res) {
    try {
      const { status } = req.params;

      if (!status) {
        return res.status(400).json({
          success: false,
          message: 'Status is required',
          error: 'Missing status in request parameters'
        });
      }

      const result = await formResponseService.getFormResponsesByStatus(status);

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
        message: 'Internal server error while fetching form responses by status',
        error: error.message
      });
    }
  }

  // Get form responses by user
  async getFormResponsesByUser(req, res) {
    try {
      const { userId } = req.params;

      if (!userId) {
        return res.status(400).json({
          success: false,
          message: 'User ID is required',
          error: 'Missing user ID in request parameters'
        });
      }

      const result = await formResponseService.getFormResponsesByUser(userId);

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
        message: 'Internal server error while fetching form responses by user',
        error: error.message
      });
    }
  }

  // Get form response statistics
  async getFormResponseStats(req, res) {
    try {
      const { formId } = req.query;

      const result = await formResponseService.getFormResponseStats(formId);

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
        message: 'Internal server error while fetching form response statistics',
        error: error.message
      });
    }
  }

  // Submit a form response
  async submitFormResponse(req, res) {
    try {
      const { id } = req.params;

      if (!id) {
        return res.status(400).json({
          success: false,
          message: 'Response ID is required',
          error: 'Missing response ID in request parameters'
        });
      }

      const result = await formResponseService.submitFormResponse(id);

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
        message: 'Internal server error while submitting form response',
        error: error.message
      });
    }
  }

  // Export form responses
  async exportFormResponses(req, res) {
    try {
      const { formId } = req.params;
      const { format = 'json' } = req.query;

      if (!formId) {
        return res.status(400).json({
          success: false,
          message: 'Form ID is required',
          error: 'Missing form ID in request parameters'
        });
      }

      const result = await formResponseService.getFormResponsesByFormId(formId);

      if (!result.success) {
        return res.status(500).json({
          success: false,
          message: result.message,
          error: result.error
        });
      }

      const responses = result.data;

      if (format === 'csv') {
        // Convert to CSV format
        if (responses.length === 0) {
          return res.status(200).send('No data to export');
        }

        // Get all unique field names from all responses
        const allFields = new Set();
        responses.forEach(response => {
          Object.keys(response.responseData).forEach(field => allFields.add(field));
        });

        const fieldNames = Array.from(allFields);
        const csvHeaders = ['ID', 'Submitted At', 'Status', ...fieldNames];
        
        let csvContent = csvHeaders.join(',') + '\n';
        
        responses.forEach(response => {
          const row = [
            response.id,
            response.createdAt,
            response.status,
            ...fieldNames.map(field => {
              const value = response.responseData[field];
              if (value === undefined || value === null) return '';
              if (typeof value === 'object') return JSON.stringify(value);
              return String(value).replace(/"/g, '""'); // Escape quotes
            })
          ];
          csvContent += row.map(cell => `"${cell}"`).join(',') + '\n';
        });

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="form-${formId}-responses.csv"`);
        res.send(csvContent);
      } else {
        // Default to JSON format
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Disposition', `attachment; filename="form-${formId}-responses.json"`);
        res.json({
          success: true,
          message: 'Form responses exported successfully',
          data: responses,
          count: responses.length,
          exportedAt: new Date().toISOString()
        });
      }
    } catch (error) {
      res.status(500).json({
        success: false,
        message: 'Internal server error while exporting form responses',
        error: error.message
      });
    }
  }
}

module.exports = new FormResponseController();
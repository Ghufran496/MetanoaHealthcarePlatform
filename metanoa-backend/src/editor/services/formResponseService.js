const databaseService = require('./databaseService');
const { supabase } = require('../../supabaseClient');
const { JSDOM } = require('jsdom');
const { buildGoalsFromNeedsPrompt } = require('../prompts/goalsFromNeeds');
const { buildGoalMatchingPrompt, validatePromptResponse, testCases } = require('../prompts/goalMatchingPrompt');
const OpenAI = require('openai');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});



function extractNeedsFromReport(reportHtml) {
  try {
    // Create a virtual DOM
    const dom = new JSDOM(reportHtml);
    const document = dom.window.document;
    
    // Find the Needs section and extract list items
    const needsList = [];
    const h3Elements = document.getElementsByTagName('h3');
    
    for (let i = 0; i < h3Elements.length; i++) {
      if (h3Elements[i].textContent.trim() === 'Needs') {
        // Get the next sibling elements until we hit another h3
        let currentElement = h3Elements[i].nextElementSibling;
        while (currentElement && currentElement.tagName !== 'H3') {
          // Extract list items if present
          if (currentElement.getElementsByTagName('li')) {
            const items = Array.from(currentElement.getElementsByTagName('li'))
              .map(li => li.textContent.trim())
              .filter(text => text);
            needsList.push(...items);
          }
          currentElement = currentElement.nextElementSibling;
        }
        break;
      }
    }
    
    return needsList.length > 0 ? needsList.join('\n') : null;
  } catch (error) {
    console.error('Error extracting needs from report:', error);
    return null;
  }
}

async function generateGoalsInBackground(reportNeeds, responseId, deptId, authenticatedUser) {
    console.log('Starting background goal generation for response ID:', responseId);
    try {
        // Validate inputs
        if (!reportNeeds || !responseId) {
            console.error('Report needs and response ID are required for goal generation');
            return;
        }

        // Validate OpenAI API key
        if (!process.env.OPENAI_API_KEY) {
            console.error('OpenAI API key not configured');
            return;
        }

        // Initialize OpenAI client
        const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

        // Get the form response to get client_id
        const formResponse = await databaseService.fetchData(
            'form_responses',
            { id: responseId }
        );

        if (!formResponse.success || formResponse.data.length === 0) {
            throw new Error('Form response not found');
        }

        const clientId = formResponse.data[0].patient_id;
        const assessmentId = formResponse.data[0].form_id;

        let departmentId = null;
        // 1. Get the form (assessment) to get workspace_id
        const formResult = await databaseService.fetchData('forms', { id: assessmentId });
        if (formResult.success && formResult.data.length > 0) {
            const workspaceId = formResult.data[0].workspace_id;
            // 2. Get the workspace to get department_id
            if (workspaceId) {
                const workspaceResult = await databaseService.fetchData('workspaces', { id: workspaceId });
                if (workspaceResult.success && workspaceResult.data.length > 0) {
                    departmentId = workspaceResult.data[0].department_id;
                }
            }
        }
        // Fallback to passed deptId if not found
        if (!departmentId && deptId) departmentId = deptId;
        

        // Split needs into array if it's a string
        const needsArray = Array.isArray(reportNeeds) ? reportNeeds : reportNeeds.split('\n');

        // Try to fetch goals from database first
        let goalsDatabase = [];
        try {
            const dbGoals = await fetchGoalDatabase(authenticatedUser?.clinic_id, authenticatedUser?.org_id, departmentId);
            if (dbGoals && dbGoals.length > 0) {
                goalsDatabase = dbGoals;
            }
        } catch (error) {
            console.error('Error fetching goals database:', error);
        }

        // Process each need separately
        for (const need of needsArray) {
            if (!need.trim()) continue;

            try {
                // Build the matching prompt for this need
                const { systemPrompt, userPrompt } = buildGoalMatchingPrompt(
                    need.trim(),
                    'all',
                    goalsDatabase
                );

                // Call OpenAI API for this need
                const response = await openai.chat.completions.create({
                    model: 'gpt-4o-mini',
                    messages: [
                        { role: 'system', content: systemPrompt },
                        { role: 'user', content: userPrompt }
                    ],
                    temperature: 0.3,
                    max_tokens: 2000
                });

                const llmResponse = response.choices[0]?.message?.content;
                const matchResult = JSON.parse(llmResponse);

                // Process matches and suggested goals
                const goalsToInsert = [];

                // Add matched goals
                if (matchResult.matches && Array.isArray(matchResult.matches)) {
                    for (const match of matchResult.matches) {
                        if (match.relevance_score >= 6) {
                            const matchedGoal = goalsDatabase.find(g => g.id === match.goal_id);
                            if (matchedGoal) {
                              const alreadyExists = goalsToInsert.some(
                                  g => g.gdb_id === matchedGoal.id
                              );

                              if (!alreadyExists) {
                                console.log("going for the insert");
                                goalsToInsert.push({
                                    client_id: clientId,
                                    assessment_response_id: responseId,
                                    assessment_id: assessmentId,
                                    department_id: deptId,
                                    gdb_id: matchedGoal.id,
                                    goal: {
                                        smart_goal: matchedGoal.smartGoal,
                                        original_need: need.trim(),
                                        relevance_score: match.relevance_score,
                                        reasoning: match.reasoning,
                                        source: 'database_match',
                                        matched_goal_id: match.goal_id
                                    }
                                });
                              }

                            }
                        }
                    }
                }

                // Add AI-suggested goals
                if (matchResult.suggested && Array.isArray(matchResult.suggested)) {
                    for (const suggestion of matchResult.suggested) {
                        goalsToInsert.push({
                            client_id: clientId,
                            assessment_response_id: responseId,
                            assessment_id: assessmentId,
                            department_id: deptId,
                            goal: {
                                smart_goal: suggestion.smartGoal,
                                original_need: need.trim(),
                                reasoning: suggestion.reasoning,
                                source: 'ai_suggested'
                            }
                        });
                    }
                }

                // Insert goals for this need
                for (const goalData of goalsToInsert) {
                    try {
                        const result = await databaseService.insertData('assessment_goals', goalData);
                        console.log(`Goal insert result:`, result);
                    } catch (insertError) {
                        console.error('Error inserting goal:', insertError);
                    }
                }

            } catch (needError) {
                console.error(`Error processing need: "${need}"`, needError);
                continue;
            }
        }

    } catch (error) {
        console.error('[GoalGeneration] Error:', error);
        // Handle specific errors
        if (error.response?.status === 429) {
            console.error('OpenAI API rate limit exceeded');
        } else if (error.response?.status === 401) {
            console.error('OpenAI API authentication failed');
        } else if (error instanceof SyntaxError) {
            console.error('Failed to parse AI response as JSON');
        } else {
            console.error('Goal generation failed:', error.message);
        }
    }
}

// Function to fetch goals from the database
async function fetchGoalDatabase(clinicId = null, orgId = null, departmentId=null) {
    console.log ("....Fetching goal database...", clinicId, orgId, departmentId);
    try {
        let query = supabase
            .from('goal_database')
            .select('*')
            .order('id', { ascending: true });

        // Only add filter if clinicId is a valid number
        if (clinicId !== null && clinicId !== undefined && clinicId !== 'null' && clinicId !== 'undefined' && clinicId !== '') {
            query = query.eq('clinic_id', Number(clinicId));
        }

        // Only add filter if orgId is a valid number
        if (orgId !== null && orgId !== undefined && orgId !== 'null' && orgId !== 'undefined' && orgId !== '') {
            query = query.eq('org_id', Number(orgId));
        }

        // Only add filter if departmentId is a valid number
        if (
            departmentId !== null &&
            departmentId !== undefined &&
            departmentId !== 'null' &&
            departmentId !== 'undefined' &&
            departmentId !== ''
        ) {

            console.log("Filtering by departmentId:", departmentId);
            // departments is a JSONB array, so we use .contains([Number(departmentId)])
            query = query.contains('departments', JSON.stringify([Number(departmentId)]));
        }

        const { data: goals, error } = await query;
        // Add this debug log right after the query
        console.log("Raw query response:", { data: goals, error });

        if (error) {
            console.error('Error fetching goal database:', error);
            return null;
        }

        

        // Transform the database records to match the expected format
        return goals.map(goal => ({
            id: goal.id,
            //framework: goal.framework || [],
            //assessedNeed: goal.assessedNeed || goal.assessed_need || '',
            smartGoal: goal.smartGoal || goal.smart_goal || '',
            //strategies: goal.strategies || '',
            //responsibleTeam: goal.responsibleTeam || goal.responsible_team || '',
            domain: goal.domain || '',
            //level: goal.level || ''
        })); 

        
    } catch (error) {
        console.error('Error in fetchGoalDatabase:', error);
        return null;
    }
}

// Fallback goal database (from the React component) - used when database is unavailable
const goalDatabase = [];

class FormResponseService {
  constructor() {
    this.tableName = 'form_responses';
  }

  // Create a new form response
  async createFormResponse(responseData) {
    try {
      const { formId, responseData: responses, submittedBy, status = 'draft', patientId } = responseData;

      if (!formId) {
        throw new Error('Form ID is required');
      }

      if (!responses || typeof responses !== 'object') {
        throw new Error('Response data is required and must be an object');
      }

      // Validate that the form exists
      const formResult = await databaseService.fetchData('forms', { id: formId });
      if (!formResult.success || formResult.data.length === 0) {
        throw new Error('Form not found');
      }

      // If patientId is provided, validate that the patient exists
      if (patientId) {
        const patientResult = await databaseService.fetchData('patients', { id: patientId });
        if (!patientResult.success || patientResult.data.length === 0) {
          throw new Error('Patient not found');
        }
      }

      const responseToCreate = {
        form_id: formId,
        response_data: responses,
        submitted_by: null,
        status: status
      };

      // Only include patient_id if it's provided
      if (patientId) {
        responseToCreate.patient_id = patientId;
      }

      const result = await databaseService.insertData(this.tableName, responseToCreate);

      if (!result.success) {
        throw new Error(result.error || 'Failed to create form response');
      }

      return {
        success: true,
        data: result.data[0],
        message: 'Form response created successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create form response',
        error: error.message
      };
    }
  }

  async createPatientFromFormResponse(responseData) {
    try {
      const { formId, responseData: responses, submittedBy, clinicId, authenticatedUser } = responseData;
      
      // Add debugging for RLS context
      console.log('Creating patient with context:', {
        authenticatedUserId: authenticatedUser?.id,
        clinicId: clinicId,
        userRole: authenticatedUser?.role_id
      });
      
      if (!formId) {
        throw new Error('Form ID is required');
      }

      if (!responses || typeof responses !== 'object') {
        throw new Error('Response data is required and must be an object');
      }

      if (!clinicId) {
        throw new Error('Clinic ID is required');
      }

      // Parse the specific fields from responseData
      let name = null;
      let dob = null;
      let gender = null;
      let phone = null;
      let email = null;
      const metadata = {};

      // Extract known fields and put the rest in metadata
      Object.keys(responses).forEach(fieldId => {
        const field = responses[fieldId];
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
        throw new Error('Patient name is required');
      }

      const latestMrnResult = await databaseService.fetchData(
        'patients',
        { clinic_id: clinicId },
        { 
          orderBy: { column: 'mrn', ascending: false }, // or use a raw query if needed
          limit: 1
        }
      );

      let newMrn = 1;
      if (latestMrnResult.success && latestMrnResult.data.length > 0) {
        const latestMrn = parseInt(latestMrnResult.data[0].mrn, 10);
        newMrn = isNaN(latestMrn) ? 1 : latestMrn + 1;
      }  

      

      const patientData = {
        clinic_id: clinicId,
        mrn: newMrn.toString(),
        name: name,
        dob: dob || null,
        gender: gender || null,
        phone: phone || null,
        email: email || null,
        metadata: Object.keys(metadata).length > 0 ? metadata : null,
        // Add user context for RLS if needed
        created_by: authenticatedUser?.id || submittedBy
      };

      // Execute the insert with proper context
      const result = await databaseService.insertData('patients', patientData, {
        userId: authenticatedUser?.id,
        clinicId: clinicId
      });

      if (!result.success) {
        throw new Error(result.error || 'Failed to create patient record');
      }

      const createdPatient = result.data[0];
      console.log('Created Patient:', createdPatient);

      // Assign patient to selected departments from multi-select fields (by department name)
      for (const fieldId of Object.keys(responses)) {
        const field = responses[fieldId];
        if (
          field &&
          field.meta &&
          field.meta.label &&
          field.meta.label.toLowerCase().includes('department') &&
          Array.isArray(field.value) &&
          field.value.length > 0
        ) {
          for (const deptName of field.value) {
            try {
              // Look up department ID by name and clinic
              const deptResult = await databaseService.fetchData('departments', {
                name: deptName,
                clinic_id: clinicId
              });
              if (!deptResult.success || deptResult.data.length === 0) {
                console.error(`Department not found: ${deptName}`);
                continue;
              }
              const departmentId = deptResult.data[0].id;
              const assignmentData = {
                patient_id: createdPatient.id,
                department_id: departmentId,
                assigned_by: authenticatedUser?.id || submittedBy,
                is_active: true
              };
              const assignmentResult = await databaseService.insertData('patient_department_assignment', assignmentData);
              if (!assignmentResult.success) {
                console.error('Failed to create patient department assignment:', assignmentResult.error);
              } else {
                console.log('Successfully created patient department assignment for department', departmentId);
              }
            } catch (assignmentError) {
              console.error('Error creating patient department assignment:', assignmentError.message);
            }
          }
        }
      }

      return {
        success: true,
        data: createdPatient,
        message: 'Patient record created successfully'
      };
    } catch (error) {
      console.error('Error in createPatientFromFormResponse:', error);
      return {
        success: false,
        message: 'Failed to create patient record',
        error: error.message
      };
    }
  }

  // Get all form responses
  async getAllFormResponses() {
    try {
      const result = await databaseService.fetchData(
        this.tableName,
        {}, // No filters - get all responses
        {
          orderBy: {
            column: 'created_at',
            ascending: false // Most recent first
          }
        }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch form responses');
      }

      // Transform the data to match frontend expectations
      const transformedData = result.data.map(response => ({
        id: response.id,
        formId: response.form_id,
        responseData: response.response_data,
        submittedBy: response.submitted_by,
        status: response.status,
        createdAt: response.created_at,
        updatedAt: response.updated_at
      }));

      return {
        success: true,
        data: transformedData,
        count: result.count,
        message: 'Form responses fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch form responses',
        error: error.message
      };
    }
  }

  // Get form responses by form ID
  async getFormResponsesByFormId(formId) {
    try {
      if (!formId) {
        throw new Error('Form ID is required');
      }

      const result = await databaseService.fetchData(
        this.tableName,
        { form_id: formId },
        {
          orderBy: {
            column: 'created_at',
            ascending: false
          }
        }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch form responses');
      }

      const transformedData = result.data.map(response => ({
        id: response.id,
        formId: response.form_id,
        responseData: response.response_data,
        submittedBy: response.submitted_by,
        status: response.status,
        createdAt: response.created_at,
        updatedAt: response.updated_at
      }));

      return {
        success: true,
        data: transformedData,
        count: result.count,
        message: 'Form responses fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch form responses',
        error: error.message
      };
    }
  }

  // Get a specific form response by ID
  async getFormResponseById(responseId) {
    try {
      if (!responseId) {
        throw new Error('Response ID is required');
      }

      const result = await databaseService.fetchData(
        this.tableName,
        { id: responseId }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch form response');
      }

      if (result.data.length === 0) {
        return {
          success: false,
          message: 'Form response not found',
          error: 'No form response found with the provided ID'
        };
      }

      const response = result.data[0];
      const transformedData = {
        id: response.id,
        formId: response.form_id,
        responseData: response.response_data,
        submittedBy: response.submitted_by,
        status: response.status,
        createdAt: response.created_at,
        updatedAt: response.updated_at
      };

      return {
        success: true,
        data: transformedData,
        message: 'Form response fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch form response',
        error: error.message
      };
    }
  }

  

  // Update a form response
  async updateFormResponse(responseId, updateData, authenticatedUser) {
    try {
      if (!responseId) {
        throw new Error('Response ID is required');
      }
  
      const allowedFields = ['response_data', 'status', 'assessment_report'];
      const filteredUpdateData = {};

      const existingResponse = await databaseService.fetchData(
              this.tableName, 
              { id: responseId }
            );
  
      // Only allow specific fields to be updated
      Object.keys(updateData).forEach(key => {
        let dbKey = key;
        
        // Map camelCase to snake_case for database fields
        if (key === 'responseData') {
          dbKey = 'response_data';
          
          // Extract reportText from responseData and save it as assessment_report
          if (updateData[key] && updateData[key].reportText) {
            filteredUpdateData['assessment_report'] = updateData[key].reportText;
          }

          // Check for signature in responseData
          if (updateData[key]?.signature?.isSigned === true) {
            // Check if form is already signed before updating
            
            

            if (existingResponse.success && 
                existingResponse.data.length > 0 && 
                !existingResponse.data[0].signed_by && 
                authenticatedUser?.id) {
              filteredUpdateData['signed_by'] = authenticatedUser.id;
              filteredUpdateData['signed_at'] = new Date().toISOString();

               

              // Trigger background goal generation if report needs exist
              const reportNeeds = existingResponse.data[0].report_needs;
              if (reportNeeds) {
                // Don't await - let it run in background
                generateGoalsInBackground(reportNeeds, responseId, authenticatedUser.dept_id, authenticatedUser)
                  .catch(error => console.error('Background goal generation failed:', error));
              } else {
                console.log('No report needs found for background goal generation');
              }
            } else {
              console.log('Form already signed or authenticated user not provided');
            }
          } else {
            filteredUpdateData['signed_by'] = null;
            filteredUpdateData['signed_at'] = null;
          }

        } else if (key === 'reportText') {
          dbKey = 'assessment_report';
        }
        
        if (allowedFields.includes(dbKey) && updateData[key] !== undefined) {
          filteredUpdateData[dbKey] = updateData[key];
        }
      });
  
      if (Object.keys(filteredUpdateData).length === 0) {
        throw new Error('No valid fields provided for update');
      }
  
      // Validate response data if provided
      if (filteredUpdateData.response_data && typeof filteredUpdateData.response_data !== 'object') {
        throw new Error('Response data must be an object');
      }
  
      // Validate assessment report if provided
      if (filteredUpdateData.assessment_report && typeof filteredUpdateData.assessment_report !== 'string') {
        throw new Error('Assessment report must be a string');
      }

      // Extract needs if report text is being updated
      if (updateData.responseData?.reportText) {
        const needsList = extractNeedsFromReport(updateData.responseData.reportText);
        if (needsList) {
          filteredUpdateData['report_needs'] = needsList;

          // Now check for signature and trigger goal generation only after needs are extracted
          if (updateData.responseData?.signature?.isSigned === true) {
            if (existingResponse.success && 
                existingResponse.data.length > 0 && 
                !existingResponse.data[0].signed_by && 
                authenticatedUser?.id) {
              
              filteredUpdateData['signed_by'] = authenticatedUser.id;
              filteredUpdateData['signed_at'] = new Date().toISOString();

              // Trigger background goal generation with the newly extracted needs
              generateGoalsInBackground(needsList, responseId, authenticatedUser.dept_id, authenticatedUser)
                .catch(error => console.error('Background goal generation failed:', error));
            } else {
              console.log('Form already signed or authenticated user not provided');
            }
          } else {
            filteredUpdateData['signed_by'] = null;
            filteredUpdateData['signed_at'] = null;
          }
        }
      }
  
      const result = await databaseService.updateData(
        this.tableName,
        { id: responseId },
        filteredUpdateData
      );
  
      if (!result.success) {
        throw new Error(result.error || 'Failed to update form response');
      }
  
      if (result.data.length === 0) {
        return {
          success: false,
          message: 'Form response not found',
          error: 'No form response found with the provided ID'
        };
      }
  
      const response = result.data[0];
      const transformedData = {
        id: response.id,
        formId: response.form_id,
        responseData: response.response_data,
        submittedBy: response.submitted_by,
        status: response.status,
        assessmentReport: response.assessment_report,
        reportGeneratedAt: response.report_generated_at,
        createdAt: response.created_at,
        updatedAt: response.updated_at
      };
  
      return {
        success: true,
        data: transformedData,
        message: 'Form response updated successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to update form response',
        error: error.message
      };
    }
  }

  // Delete a form response
  async deleteFormResponse(responseId) {
    try {
      if (!responseId) {
        throw new Error('Response ID is required');
      }

      const result = await databaseService.deleteData(
        this.tableName,
        { id: responseId }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to delete form response');
      }

      if (result.data.length === 0) {
        return {
          success: false,
          message: 'Form response not found',
          error: 'No form response found with the provided ID'
        };
      }

      return {
        success: true,
        data: result.data[0],
        message: 'Form response deleted successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to delete form response',
        error: error.message
      };
    }
  }

  // Get form responses by status
  async getFormResponsesByStatus(status) {
    try {
      const result = await databaseService.fetchData(
        this.tableName,
        { status: status },
        {
          orderBy: {
            column: 'created_at',
            ascending: false
          }
        }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch form responses by status');
      }

      const transformedData = result.data.map(response => ({
        id: response.id,
        formId: response.form_id,
        responseData: response.response_data,
        submittedBy: response.submitted_by,
        status: response.status,
        createdAt: response.created_at,
        updatedAt: response.updated_at
      }));

      return {
        success: true,
        data: transformedData,
        count: result.count,
        message: `Form responses with status ${status} fetched successfully`
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch form responses by status',
        error: error.message
      };
    }
  }

  // Get form responses by user
  async getFormResponsesByUser(userId) {
    try {
      if (!userId) {
        throw new Error('User ID is required');
      }

      const result = await databaseService.fetchData(
        this.tableName,
        { submitted_by: userId },
        {
          orderBy: {
            column: 'created_at',
            ascending: false
          }
        }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch form responses by user');
      }

      const transformedData = result.data.map(response => ({
        id: response.id,
        formId: response.form_id,
        responseData: response.response_data,
        submittedBy: response.submitted_by,
        status: response.status,
        createdAt: response.created_at,
        updatedAt: response.updated_at
      }));

      return {
        success: true,
        data: transformedData,
        count: result.count,
        message: 'User form responses fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch form responses by user',
        error: error.message
      };
    }
  }

  // Get form response statistics
  async getFormResponseStats(formId = null) {
    try {
      const filters = formId ? { form_id: formId } : {};
      const result = await databaseService.fetchData(this.tableName, filters);

      if (!result.success) {
        throw new Error(result.error || 'Failed to fetch form response statistics');
      }

      const totalResponses = result.count;
      
      // Count by status
      const statusStats = result.data.reduce((acc, response) => {
        acc[response.status] = (acc[response.status] || 0) + 1;
        return acc;
      }, {});

      // Count by form if not filtering by specific form
      let formStats = {};
      if (!formId) {
        formStats = result.data.reduce((acc, response) => {
          acc[response.form_id] = (acc[response.form_id] || 0) + 1;
          return acc;
        }, {});
      }

      return {
        success: true,
        data: {
          total: totalResponses,
          byStatus: statusStats,
          byForm: formStats,
          lastSubmitted: result.data.length > 0 ? result.data[0].created_at : null
        },
        message: 'Form response statistics fetched successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to fetch form response statistics',
        error: error.message
      };
    }
  }

  // Submit a form response (change status from draft to submitted)
  async submitFormResponse(responseId) {
    try {
      if (!responseId) {
        throw new Error('Response ID is required');
      }

      const result = await databaseService.updateData(
        this.tableName,
        { id: responseId },
        { status: 'submitted' }
      );

      if (!result.success) {
        throw new Error(result.error || 'Failed to submit form response');
      }

      if (result.data.length === 0) {
        return {
          success: false,
          message: 'Form response not found',
          error: 'No form response found with the provided ID'
        };
      }

      const response = result.data[0];
      const transformedData = {
        id: response.id,
        formId: response.form_id,
        responseData: response.response_data,
        submittedBy: response.submitted_by,
        status: response.status,
        createdAt: response.created_at,
        updatedAt: response.updated_at
      };

      return {
        success: true,
        data: transformedData,
        message: 'Form response submitted successfully'
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to submit form response',
        error: error.message
      };
    }
  }

  
}

module.exports = new FormResponseService();
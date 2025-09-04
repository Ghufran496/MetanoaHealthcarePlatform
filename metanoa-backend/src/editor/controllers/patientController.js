const { supabase } = require('../../supabaseClient');
const { buildAssessmentReportPrompt } = require('../prompts/assessmentReport');
const {buildGoalsPrompt} = require('../prompts/goals');
const { buildPlanPrompt } = require('../prompts/plan');
const OpenAI = require('openai');
// Defer OpenAI client creation to request handlers to avoid boot-time failures when key is missing


function parseResponseData(responseData) {
    try {
        // If responseData is already an array in the desired format, return it
        if (Array.isArray(responseData) && responseData.length > 0 && responseData[0].question && responseData[0].response) {
            return responseData;
        }

        // If responseData is an object with nested structure (field_id: {meta: {label}, value})
        if (typeof responseData === 'object' && responseData !== null) {
            return Object.entries(responseData).map(([fieldId, fieldData]) => {
                // Handle nested structure with meta and value
                if (fieldData && typeof fieldData === 'object' && fieldData.meta && fieldData.value !== undefined) {
                    return {
                        question: fieldData.meta.label || fieldId,
                        response: Array.isArray(fieldData.value) ? fieldData.value.join(', ') : String(fieldData.value || '')
                    };
                }
                // Handle simple key-value pairs (fallback)
                else {
                    return {
                        question: fieldId,
                        response: Array.isArray(fieldData) ? fieldData.join(', ') : String(fieldData || '')
                    };
                }
            });
        }

        // If responseData is a string, try to parse it
        if (typeof responseData === 'string') {
            const parsed = JSON.parse(responseData);
            return parseResponseData(parsed); // Recursive call with parsed data
        }

        // Fallback: return empty array
        return [];
    } catch (error) {
        console.error('Error parsing response data:', error);
        return [];
    }
}

function extractFieldFromMetadata(metadata, fieldName) {
    if (!metadata || typeof metadata !== 'object') return null;
    for (const key in metadata) {
        const field = metadata[key];
        if (
            field &&
            field.meta &&
            typeof field.meta.label === 'string' &&
            field.meta.label.trim().toLowerCase() === fieldName.toLowerCase()
        ) {
            return field.value || null;
        }
    }
    return null;
}

class patientController {

    
    async getPatients(req, res) {
        try {
            // Get clinic_id from authenticated user
            const clinic_id = req.user.clinic_id;
            const dept_id = req.user.dept_id;

            
            // Get query parameters for filtering and pagination
            const { 
                search, 
                page = 1, 
                limit = 50,
                sortBy = 'name',
                sortOrder = 'asc'
            } = req.query;

            // Validate and sanitize pagination parameters
            const validPage = Math.max(1, parseInt(page) || 1);
            const validLimit = Math.min(100, Math.max(1, parseInt(limit) || 50)); // Limit between 1-100
    
            let query = supabase
                .from('patients')
                .select(`
                    *
                `, { count: 'exact' })
                .eq('clinic_id', clinic_id);

            
    
            
            if (search) {
                query = query.or(`name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`);
            }
    
            // Add sorting
            const ascending = sortOrder.toLowerCase() === 'asc';
            query = query.order(sortBy, { ascending });
    
            // Add pagination using validated values
            const from = (validPage - 1) * validLimit;
            const to = from + validLimit - 1;
            query = query.range(from, to);
    
            const { data: patients, error, count } = await query;
    
            if (error) {
                console.error('Database error:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching patients from database',
                    error: error.message
                });
            }
    
            // Transform the data to include calculated age and format response
            const formattedPatients = patients.map(patient => {
            
                // Calculate age from date of birth
            const age = patient.dob ? 
                Math.floor((new Date() - new Date(patient.dob)) / (365.25 * 24 * 60 * 60 * 1000)) : 
                null;

            const departments = patient.patient_department_assignment?.map(assignment => ({
                id: assignment.departments.id,
                name: assignment.departments.name
            })) || [];

                
    
                return {
                    id: patient.id,
                    mrn: patient.mrn,
                    name: patient.name,
                    age: age,
                    dob: patient.dob,
                    gender: patient.gender,
                    phone: patient.phone,
                    email: patient.email,
                    metadata: patient.metadata,
                    departments: departments,
                    createdAt: patient.created_at,
                    updatedAt: patient.updated_at
                };
            });
    
            // Calculate pagination info using validated values
            const totalPages = Math.ceil(count / validLimit);
            const hasNextPage = validPage < totalPages;
            const hasPreviousPage = validPage > 1;
    
            res.status(200).json({
                success: true,
                data: formattedPatients,
                pagination: {
                    currentPage: validPage,
                    totalPages,
                    totalCount: count,
                    pageSize: validLimit,
                    hasNextPage,
                    hasPreviousPage
                }
            });
    
        } catch (error) {
            console.error('Server error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching patients',
                error: error.message
            });
        }
    }

    async getPatient(req, res) {
        try {
            const { id } = req.params;
            const clinic_id = req.user.clinic_id;
            
    
            // Validate patient ID
            if (!id || isNaN(parseInt(id))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }
    
            // Fetch patient by ID and ensure they belong to the same clinic
            const { data: patient, error } = await supabase
                .from('patients')
                .select(`
                    *,
                    patient_department_assignment!inner(
                        department_id,
                        is_active,
                        departments!inner(
                            id,
                            name
                        )
                    )
                `)
                .eq('id', parseInt(id))
                .eq('clinic_id', clinic_id)
                //.eq('patient_department_assignment.is_active', true)
                .single();
    
            if (error) {
                if (error.code === 'PGRST116') { // Not found error
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Database error:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching patient from database',
                    error: error.message
                });
            }
    
            // Calculate age from date of birth
            const age = patient.dob ? 
                Math.floor((new Date() - new Date(patient.dob)) / (365.25 * 24 * 60 * 60 * 1000)) : 
                null;

            const departments = patient.patient_department_assignment?.map(assignment => ({
                id: assignment.departments.id,
                name: assignment.departments.name
            })) || [];

            const userDeptId = req.user.dept_id;
            
            // Separate user's department and other departments
            let userDepartment = null;
            const otherDepartments = [];
            
            departments.forEach(dept => {
                if (dept.id === parseInt(userDeptId)) {
                    // Add progress field to user's department
                    dept.progress = "progress placeholder";
                    userDepartment = dept;
                } else {
                    otherDepartments.push(dept);
                }
            });

             // Sort other departments alphabetically by name
            otherDepartments.sort((a, b) => a.name.localeCompare(b.name));
            
            // Combine: user's department first, then others
            const sortedDepartments = userDepartment 
                ? [userDepartment, ...otherDepartments]
                : otherDepartments;


            const address = extractFieldFromMetadata(patient.metadata, 'address');
            const bio = extractFieldFromMetadata(patient.metadata, 'bio');

            // Format response
            const formattedPatient = {
                id: patient.id,
                mrn: patient.mrn,
                name: patient.name,
                age: age,
                dob: patient.dob,
                gender: patient.gender,
                phone: patient.phone,
                email: patient.email,
                address: address,
                bio: bio,
                //metadata: patient.metadata,
                departments: sortedDepartments,
                createdAt: patient.created_at,
                updatedAt: patient.updated_at
            };
    
            res.status(200).json({
                success: true,
                data: formattedPatient,
                message: 'Patient retrieved successfully'
            });
    
        } catch (error) {
            console.error('Server error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching patient',
                error: error.message
            });
        }
    }

    async postPatient(req, res) {
        try {
            const {
                mrn,
                name,
                dob,
                gender,
                phone,
                email,
                metadata
            } = req.body;

            // Get clinic_id from authenticated user
            const clinic_id = req.user.clinic_id;

            // Validate required fields
            if (!mrn || !name) {
                return res.status(400).json({
                    success: false,
                    message: 'MRN and name are required fields'
                });
            }

            // Check if MRN already exists in the clinic
            const { data: existingPatient, error: checkError } = await supabase
                .from('patients')
                .select('id')
                .eq('mrn', mrn)
                .eq('clinic_id', clinic_id)
                .single();

            if (checkError && checkError.code !== 'PGRST116') { // PGRST116 is "not found" error
                console.error('Error checking existing patient:', checkError);
                return res.status(500).json({
                    success: false,
                    message: 'Error checking patient existence',
                    error: checkError.message
                });
            }

            if (existingPatient) {
                return res.status(409).json({
                    success: false,
                    message: 'Patient with this MRN already exists in the clinic'
                });
            }

            // Insert new patient
            const { data: newPatient, error: insertError } = await supabase
                .from('patients')
                .insert([{
                    clinic_id,
                    mrn,
                    name,
                    dob: dob || null,
                    gender: gender || null,
                    phone: phone || null,
                    email: email || null,
                    metadata: metadata || null
                }])
                .select()
                .single();

            if (insertError) {
                console.error('Database error:', insertError);
                return res.status(500).json({
                    success: false,
                    message: 'Error creating patient record',
                    error: insertError.message
                });
            }

            res.status(201).json({
                success: true,
                message: 'Patient created successfully',
                patient: newPatient
            });

        } catch (error) {
            console.error('Server error:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    async getFormsAvailable(req, res) {
        try {
            const { patientId } = req.params;
            const clinic_id = req.user.clinic_id;

            // Validate patient ID
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }

            // First, verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();

            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }

            // Get all Assessment forms assigned to the clinic
            const { data: clinicForms, error: clinicFormsError } = await supabase
                .from('form_clinic_assignment')
                .select(`
                    form_id,
                    forms!inner(
                        id,
                        name,
                        description,
                        form_type,
                        created_at,
                        is_active
                    )
                `)
                .eq('clinic_id', clinic_id)
                .eq('forms.is_active', true)
                .eq('forms.form_type', 'Assessment');

            if (clinicFormsError) {
                console.error('Clinic forms query error:', clinicFormsError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching clinic forms',
                    error: clinicFormsError.message
                });
            }

            // Get form responses for this patient for all clinic forms
            const formIds = clinicForms?.map(cf => cf.forms.id) || [];

            // Only query form responses if there are forms
            let formResponses = [];
            if (formIds.length > 0) {
                const { data: responseData, error: responsesError } = await supabase
                    .from('form_responses')
                    .select('id, form_id, created_at, updated_at, status')
                    .eq('patient_id', parseInt(patientId))
                    .in('form_id', formIds)
                    .order('created_at', { ascending: false });

                if (responsesError) {
                    console.error('Form responses query error:', responsesError);
                    return res.status(500).json({
                        success: false,
                        message: 'Error fetching form responses',
                        error: responsesError.message
                    });
                }
                
                formResponses = responseData || [];
            }

            // Get only the latest response for each form
            const latestResponsesByFormId = formResponses.reduce((acc, response) => {
                if (!acc[response.form_id]) {
                    acc[response.form_id] = {
                        id: response.id,
                        createdAt: response.created_at,
                        updatedAt: response.updated_at,
                        status: response.status
                    };
                }
                return acc;
            }, {});

            // Format the response data
            const availableForms = (clinicForms || []).map(cf => {
                const latestSubmission = latestResponsesByFormId[cf.forms.id] || null;
                
                return {
                    id: cf.forms.id,
                    name: cf.forms.name,
                    description: cf.forms.description,
                    formType: cf.forms.form_type,
                    createdAt: cf.forms.created_at,
                    isActive: cf.forms.is_active,
                    submission: latestSubmission
                };
            });

            res.status(200).json({
                success: true,
                data: availableForms,
                message: 'Available assessment forms retrieved successfully',
                meta: {
                    patientId: parseInt(patientId),
                    clinicId: clinic_id,
                    totalForms: availableForms.length,
                    formType: 'Assessment',
                    formsWithSubmissions: availableForms.filter(f => f.latestSubmission !== null).length
                }
            });

        } catch (error) {
            console.error('Server error in getFormsAvailable:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching available forms',
                error: error.message
            });
        }
    }


    
    async getFormsAssigned(req, res) {
        try {
            const { patientId } = req.params;
            const clinic_id = req.user.clinic_id;

            // Validate patient ID
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }

            // First, verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();

            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }

            // Get forms assigned to this patient
            const { data: assignedForms, error: assignedFormsError } = await supabase
                .from('form_patient_assignment')
                .select(`
                    id,
                    form_id,
                    forms!inner(
                        id,
                        name,
                        description,
                        form_type,
                        created_at,
                        is_active
                    )
                `)
                .eq('patient_id', parseInt(patientId))
                .eq('forms.is_active', true);

            if (assignedFormsError) {
                console.error('Assigned forms query error:', assignedFormsError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching assigned forms',
                    error: assignedFormsError.message
                });
            }

            // Get all form responses for this patient
            const { data: formResponses, error: responsesError } = await supabase
                .from('form_responses')
                .select(`
                    id,
                    form_id,
                    status,
                    created_at,
                    updated_at,
                    submitted_by
                `)
                .eq('patient_id', parseInt(patientId))
                .order('created_at', { ascending: false });

            if (responsesError) {
                console.error('Form responses query error:', responsesError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching form responses',
                    error: responsesError.message
                });
            }

            // Group responses by form_id for easier lookup
            const responsesByFormId = formResponses.reduce((acc, response) => {
                if (!acc[response.form_id]) {
                    acc[response.form_id] = [];
                }
                acc[response.form_id].push({
                    id: response.id,
                    status: response.status,
                    createdAt: response.created_at,
                    updatedAt: response.updated_at,
                    submittedBy: response.submitted_by
                });
                return acc;
            }, {});

            // Format the response with submissions included
            const formattedForms = assignedForms.map(af => {
                const formSubmissions = responsesByFormId[af.forms.id] || [];
                
                return {
                    id: af.forms.id,
                    name: af.forms.name,
                    description: af.forms.description,
                    formType: af.forms.form_type,
                    createdAt: af.forms.created_at,
                    isActive: af.forms.is_active,
                    assignmentId: af.id,
                    submissions: formSubmissions,
                    submissionStats: {
                        totalSubmissions: formSubmissions.length,
                        draftSubmissions: formSubmissions.filter(s => s.status === 'draft').length,
                        submittedSubmissions: formSubmissions.filter(s => s.status === 'submitted').length,
                        lastSubmissionAt: formSubmissions.length > 0 ? formSubmissions[0].createdAt : null
                    }
                };
            });

            res.status(200).json({
                success: true,
                data: formattedForms,
                message: 'Assigned forms with submissions retrieved successfully',
                meta: {
                    patientId: parseInt(patientId),
                    clinicId: clinic_id,
                    totalForms: formattedForms.length,
                    totalSubmissions: formResponses.length
                }
            });

        } catch (error) {
            console.error('Server error in getFormsAssigned:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching assigned forms',
                error: error.message
            });
        }
    }
    


    async assignFormToPatient(req, res) {
        try {
            const { patientId } = req.params;
            const { form_id } = req.body;
            const clinic_id = req.user.clinic_id;
    
            // Validate inputs
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }
    
            if (!form_id) {
                return res.status(400).json({
                    success: false,
                    message: 'Form ID is required'
                });
            }
    
            // Verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();
    
            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }
    
            // Verify the form exists and is assigned to the clinic
            const { data: clinicForm, error: clinicFormError } = await supabase
                .from('form_clinic_assignment')
                .select(`
                    form_id,
                    forms!inner(
                        id,
                        name,
                        form_type,
                        is_active
                    )
                `)
                .eq('form_id', form_id)
                .eq('clinic_id', clinic_id)
                .eq('forms.is_active', true)
                .single();
    
            if (clinicFormError) {
                if (clinicFormError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Form not found or not assigned to your clinic'
                    });
                }
                
                console.error('Form validation error:', clinicFormError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating form',
                    error: clinicFormError.message
                });
            }
    
            // Check if the form is already assigned to the patient
            const { data: existingAssignment, error: existingError } = await supabase
                .from('form_patient_assignment')
                .select('id')
                .eq('form_id', form_id)
                .eq('patient_id', parseInt(patientId))
                .single();
    
            if (existingAssignment) {
                return res.status(409).json({
                    success: false,
                    message: 'Form is already assigned to this patient'
                });
            }
    
            // If existingError is not a "not found" error, it's a real error
            if (existingError && existingError.code !== 'PGRST116') {
                console.error('Error checking existing assignment:', existingError);
                return res.status(500).json({
                    success: false,
                    message: 'Error checking existing assignment',
                    error: existingError.message
                });
            }
    
            // Create the assignment
            const { data: assignment, error: assignmentError } = await supabase
                .from('form_patient_assignment')
                .insert({
                    form_id: form_id,
                    patient_id: parseInt(patientId)
                })
                .select('*')
                .single();
    
            if (assignmentError) {
                console.error('Assignment creation error:', assignmentError);
                return res.status(500).json({
                    success: false,
                    message: 'Error creating form assignment',
                    error: assignmentError.message
                });
            }
    
            res.status(201).json({
                success: true,
                data: {
                    assignmentId: assignment.id,
                    formId: assignment.form_id,
                    patientId: assignment.patient_id,
                    formName: clinicForm.forms.name,
                    formType: clinicForm.forms.form_type
                },
                message: 'Form successfully assigned to patient'
            });
    
        } catch (error) {
            console.error('Server error in assignPatientForm:', error);
            res.status(500).json({
                success: false,
                message: 'Error assigning form to patient',
                error: error.message
            });
        }
    }
    
        
    
    async unassignFormFromPatient(req, res) {
        try {
            const { patientId } = req.params;
            const { form_id } = req.body;
            const clinic_id = req.user.clinic_id;
    
            // Validate inputs
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }
    
            if (!form_id) {
                return res.status(400).json({
                    success: false,
                    message: 'Form ID is required'
                });
            }
    
            // Verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();
    
            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }
    
            // Check if the assignment exists
            const { data: existingAssignment, error: existingError } = await supabase
                .from('form_patient_assignment')
                .select(`
                    id,
                    form_id,
                    patient_id,
                    forms!inner(
                        name,
                        form_type
                    )
                `)
                .eq('form_id', form_id)
                .eq('patient_id', parseInt(patientId))
                .single();
    
            if (existingError) {
                if (existingError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Form assignment not found for this patient'
                    });
                }
                
                console.error('Error checking existing assignment:', existingError);
                return res.status(500).json({
                    success: false,
                    message: 'Error checking form assignment',
                    error: existingError.message
                });
            }
    
            // Remove the assignment
            const { error: deleteError } = await supabase
                .from('form_patient_assignment')
                .delete()
                .eq('id', existingAssignment.id);
    
            if (deleteError) {
                console.error('Assignment deletion error:', deleteError);
                return res.status(500).json({
                    success: false,
                    message: 'Error removing form assignment',
                    error: deleteError.message
                });
            }
    
            res.status(200).json({
                success: true,
                data: {
                    assignmentId: existingAssignment.id,
                    formId: existingAssignment.form_id,
                    patientId: existingAssignment.patient_id,
                    formName: existingAssignment.forms.name,
                    formType: existingAssignment.forms.form_type
                },
                message: 'Form assignment successfully removed from patient'
            });
    
        } catch (error) {
            console.error('Server error in unassignFormFromPatient:', error);
            res.status(500).json({
                success: false,
                message: 'Error removing form assignment',
                error: error.message
            });
        }
    }



    
    async deleteFormResponse(req, res) {
        try {
            const { id } = req.params;
            const clinic_id = req.user.clinic_id;
    
            // Validate response ID
            if (!id) {
                return res.status(400).json({
                    success: false,
                    message: 'Form response ID is required'
                });
            }
    
            // First, get the form response and verify access
            const { data: formResponse, error: responseError } = await supabase
                .from('form_responses')
                .select(`
                    id,
                    form_id,
                    patient_id,
                    status,
                    created_at,
                    patients!inner(
                        id,
                        clinic_id,
                        name
                    )
                `)
                .eq('id', id)
                .single();
    
            if (responseError) {
                if (responseError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Form response not found'
                    });
                }
                
                console.error('Form response query error:', responseError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching form response',
                    error: responseError.message
                });
            }
    
            // Verify the patient belongs to the user's clinic
            if (formResponse.patients.clinic_id !== clinic_id) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied: Form response does not belong to your clinic'
                });
            }
    
            // Delete the form response
            const { error: deleteError } = await supabase
                .from('form_responses')
                .delete()
                .eq('id', id);
    
            if (deleteError) {
                console.error('Form response deletion error:', deleteError);
                return res.status(500).json({
                    success: false,
                    message: 'Error deleting form response',
                    error: deleteError.message
                });
            }
    
            res.status(200).json({
                success: true,
                data: {
                    responseId: formResponse.id,
                    formId: formResponse.form_id,
                    patientId: formResponse.patient_id,
                    patientName: formResponse.patients.name,
                    status: formResponse.status,
                    deletedAt: new Date().toISOString()
                },
                message: 'Form response successfully deleted'
            });
    
        } catch (error) {
            console.error('Server error in deleteFormResponse:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting form response',
                error: error.message
            });
        }
    }
    
        
    
    
        
    
    async getAssessmentReport(req, res) {
        try {
            const { patientId, formId } = req.params;
            const { regenerate } = req.query;
            const clinic_id = req.user.clinic_id;
    
            // Validate inputs
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }
    
            if (!formId) {
                return res.status(400).json({
                    success: false,
                    message: 'Form ID is required'
                });
            }
    
            // Verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, name, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();
    
            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }
    
            // Get the form response data including existing report info
            const { data: formResponse, error: responseError } = await supabase
                .from('form_responses')
                .select(`
                    id,
                    form_id,
                    response_data,
                    status,
                    created_at,
                    updated_at,
                    assessment_report,
                    report_generated_at,
                    forms!inner(
                        name,
                        description,
                        form_type
                    )
                `)
                .eq('form_id', formId)
                .eq('patient_id', parseInt(patientId))
                .eq('status', 'submitted')
                .order('created_at', { ascending: false })
                .limit(1)
                .single();
    
            if (responseError) {
                if (responseError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'No submitted assessment found for this patient and form'
                    });
                }
                
                console.error('Form response query error:', responseError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching assessment data',
                    error: responseError.message
                });
            }
    
            let reportToReturn = formResponse.assessment_report || '';
            let isNewReport = false;
    
            // Generate new report if regenerate is true
            if (regenerate === 'true') {
                console.log('Generating new assessment report...');
                
                try {
                    // Prepare assessment data for the prompt
                    const assessmentData = parseResponseData(formResponse.response_data);
    
                    // Generate the prompts
                    const { systemPrompt, userPrompt } = buildAssessmentReportPrompt(assessmentData);
    
                    // Call OpenAI API to generate the report
                    if (!process.env.OPENAI_API_KEY) {
                        return res.status(500).json({
                            success: false,
                            message: 'OpenAI API key not configured'
                        });
                    }
                    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
                    console.log('Calling OpenAI API to generate assessment report...');
                    const completion = await openai.chat.completions.create({
                        model: "gpt-4o-mini",
                        messages: [
                            {
                                role: "system",
                                content: systemPrompt
                            },
                            {
                                role: "user",
                                content: userPrompt
                            }
                        ],
                        max_tokens: 2000,
                        temperature: 0.3
                    });
    
                    const generatedReport = completion.choices[0].message.content;
                    const reportGeneratedAt = new Date().toISOString();
                    isNewReport = true;
    
                    // Save the generated report back to the form_responses table
                    const { data: updatedResponse, error: updateError } = await supabase
                        .from('form_responses')
                        .update({
                            assessment_report: generatedReport,
                            report_generated_at: reportGeneratedAt
                        })
                        .eq('id', formResponse.id)
                        .select('*')
                        .single();
    
                    if (updateError) {
                        console.error('Error saving assessment report:', updateError);
                        // Still return the generated report even if saving fails
                        return res.status(500).json({
                            success: false,
                            message: 'Report generated but failed to save to database',
                            data: {
                                report: generatedReport,
                                isNewReport: true,
                                formName: formResponse.forms.name
                            },
                            error: updateError.message
                        });
                    }
    
                    reportToReturn = generatedReport;
    
                } catch (aiError) {
                    console.error('Error generating AI report:', aiError);
                    
                    // Handle OpenAI specific errors
                    if (aiError.code === 'insufficient_quota') {
                        return res.status(429).json({
                            success: false,
                            message: 'OpenAI API quota exceeded',
                            error: 'Please check your OpenAI billing and usage limits'
                        });
                    }
                    
                    if (aiError.code === 'invalid_api_key') {
                        return res.status(401).json({
                            success: false,
                            message: 'Invalid OpenAI API key',
                            error: 'Please check your OpenAI API configuration'
                        });
                    }
    
                    return res.status(500).json({
                        success: false,
                        message: 'Error generating assessment report',
                        error: aiError.message
                    });
                }
            }
    
            res.status(200).json({
                success: true,
                data: {
                    report: reportToReturn,
                    isNewReport,
                    formName: formResponse.forms.name
                },
                message: isNewReport ? 'New assessment report generated successfully' : 'Existing assessment report retrieved successfully'
            });
    
        } catch (error) {
            console.error('Server error in getAssessmentReport:', error);
            res.status(500).json({
                success: false,
                message: 'Error processing assessment report request',
                error: error.message
            });
        }
    }
    
    
    

    
    async getTherapyGoals(req, res) {
        try {
            const { patientId } = req.params;
            const { regenerate } = req.query;
            const clinic_id = req.user.clinic_id;
    
            // Validate patient ID
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }
    
            // Fetch patient to verify clinic access and get patient info
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, dob, clinic_id, name')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();
    
            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient query error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching patient',
                    error: patientError.message
                });
            }
    
            // Get existing therapy goals
            const { data: existingGoal, error: goalFetchError } = await supabase
                .from('therapy_goals')
                .select('id, goals')
                .eq('patient_id', parseInt(patientId))
                .single();
    
            let goalsToReturn = '';
            let isNewGoals = false;
    
            // Generate new goals if regenerate is true
            if (regenerate === 'true') {
                console.log('Generating new therapy goals...');
                
                try {
                    // Calculate age from DOB
                    let age = null;
                    if (patient.dob) {
                        const dob = new Date(patient.dob);
                        const today = new Date();
                        age = today.getFullYear() - dob.getFullYear();
                        const m = today.getMonth() - dob.getMonth();
                        if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
                            age--;
                        }
                    }
    
                    // Fetch all assessment reports for this patient
                    const { data: responses, error: responsesError } = await supabase
                        .from('form_responses')
                        .select('assessment_report')
                        .eq('patient_id', parseInt(patientId))
                        .not('assessment_report', 'is', null);
    
                    if (responsesError) {
                        console.error('Assessment reports query error:', responsesError);
                        return res.status(500).json({
                            success: false,
                            message: 'Error fetching assessment reports',
                            error: responsesError.message
                        });
                    }
    
                    const assessmentReports = (responses || [])
                        .map(r => r.assessment_report)
                        .filter(Boolean);
    
                    if (assessmentReports.length === 0) {
                        return res.status(404).json({
                            success: false,
                            message: 'No assessment reports found for this patient. Cannot generate therapy goals.'
                        });
                    }
    
                    // Build the prompt
                    const { systemPrompt, userPrompt } = buildGoalsPrompt();
    
                    let prompt = `${userPrompt}\n\nPatient Name: ${patient.name}\nPatient Age: ${age ?? 'Unknown'}\n\nAssessment Reports:\n`;
                    assessmentReports.forEach((report, idx) => {
                        prompt += `\n--- Assessment Report ${idx + 1} ---\n${report}\n`;
                    });
    
                    // Call OpenAI API
                    if (!process.env.OPENAI_API_KEY) {
                        return res.status(500).json({
                            success: false,
                            message: 'OpenAI API key not configured'
                        });
                    }
                    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
                    console.log('Calling OpenAI API to generate therapy goals...');
                    const completion = await openai.chat.completions.create({
                        model: "gpt-4o-mini",
                        messages: [
                            { role: "system", content: systemPrompt },
                            { role: "user", content: prompt }
                        ],
                        max_tokens: 1500,
                        temperature: 0.3
                    });
    
                    const generatedGoals = completion.choices[0].message.content;
                    isNewGoals = true;
    
                    // Save or update therapy goals in the therapy_goals table
                    if (existingGoal && existingGoal.id) {
                        // Update existing row
                        const { data: updatedGoal, error: updateError } = await supabase
                            .from('therapy_goals')
                            .update({
                                goals: generatedGoals,
                                updated_at: new Date().toISOString()
                            })
                            .eq('id', existingGoal.id)
                            .select('*')
                            .single();
    
                        if (updateError) {
                            console.error('Error updating therapy goals:', updateError);
                            return res.status(500).json({
                                success: false,
                                message: 'Therapy goals generated but failed to update in database',
                                data: { goals: generatedGoals, isNewGoals: true },
                                error: updateError.message
                            });
                        }
                    } else {
                        // Insert new row
                        const { data: insertedGoal, error: insertError } = await supabase
                            .from('therapy_goals')
                            .insert({
                                patient_id: parseInt(patientId),
                                goals: generatedGoals,
                                updated_at: new Date().toISOString()
                            })
                            .select('*')
                            .single();
    
                        if (insertError) {
                            console.error('Error saving therapy goals:', insertError);
                            return res.status(500).json({
                                success: false,
                                message: 'Therapy goals generated but failed to save to database',
                                data: { goals: generatedGoals, isNewGoals: true },
                                error: insertError.message
                            });
                        }
                    }
    
                    goalsToReturn = generatedGoals;
    
                } catch (aiError) {
                    console.error('Error generating AI therapy goals:', aiError);
                    
                    // Handle OpenAI specific errors
                    if (aiError.code === 'insufficient_quota') {
                        return res.status(429).json({
                            success: false,
                            message: 'OpenAI API quota exceeded',
                            error: 'Please check your OpenAI billing and usage limits'
                        });
                    }
                    
                    if (aiError.code === 'invalid_api_key') {
                        return res.status(401).json({
                            success: false,
                            message: 'Invalid OpenAI API key',
                            error: 'Please check your OpenAI API configuration'
                        });
                    }
    
                    return res.status(500).json({
                        success: false,
                        message: 'Error generating therapy goals',
                        error: aiError.message
                    });
                }
            } else {
                // Return existing goals or empty string
                goalsToReturn = (existingGoal && existingGoal.goals) ? existingGoal.goals : '';
            }
    
            res.status(200).json({
                success: true,
                data: {
                    goals: goalsToReturn,
                    isNewGoals,
                    patientId: patient.id,
                    patientName: patient.name
                },
                message: isNewGoals ? 'New therapy goals generated successfully' : 'Existing therapy goals retrieved successfully'
            });
    
        } catch (error) {
            console.error('Server error in getTherapyGoals:', error);
            res.status(500).json({
                success: false,
                message: 'Error processing therapy goals request',
                error: error.message
            });
        }
    }
    
    

    

    async getTherapyPlan(req, res) {
        try {
            const { patientId } = req.params;
            const clinic_id = req.user.clinic_id;
            const userId = req.user.id; // Get the logged-in user ID
    
            // 1. Fetch patient
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }
    
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, clinic_id, name')
                .eq('id', parseInt(patientId))
                .single();
    
            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found'
                    });
                }
                console.error('Patient query error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching patient',
                    error: patientError.message
                });
            }
    
            if (patient.clinic_id !== clinic_id) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied: Patient does not belong to your clinic'
                });
            }
    
            // 2. Check if sessions already exist for this patient and consultant
            const { data: existingSessions, error: sessionsCheckError } = await supabase
                .from('sessions')
                .select('id, plan, session_notes, soap_notes')
                .eq('patient_id', parseInt(patientId))
                .eq('consultant_id', userId)
                .eq('is_deleted', false)
                .order('created_at', { ascending: true });
    
            if (sessionsCheckError) {
                console.error('Error checking existing sessions:', sessionsCheckError);
                return res.status(500).json({
                    success: false,
                    message: 'Error checking existing sessions',
                    error: sessionsCheckError.message
                });
            }
    
            // 3. If sessions exist, return them without calling OpenAI
            if (existingSessions && existingSessions.length > 0) {
                const { data: therapyGoal, error: therapyGoalError } = await supabase
                    .from('therapy_goals')
                    .select('sessions_count')
                    .eq('patient_id', parseInt(patientId))
                    .single();

                const sessionsCount = therapyGoal?.sessions_count || null;
                return res.status(200).json({
                    success: true,
                    data: {
                        plan: existingSessions,
                        sessions_count: sessionsCount,
                        patientId: patient.id,
                        patientName: patient.name
                    },
                    message: 'Existing therapy plan retrieved successfully'
                });
            }
    
            // 4. If no sessions exist, proceed with generating new plan
            // Fetch goals from therapy_goals table
            /*const { data: goalRow, error: goalError } = await supabase
                .from('therapy_goals')
                .select('goals')
                .eq('patient_id', parseInt(patientId))
                .single();
    
            if (goalError || !goalRow || !goalRow.goals) {
                return res.status(404).json({
                    success: false,
                    message: 'No therapy goals found for this patient'
                });
            }
    
            // 5. Build prompt
            const { systemPrompt, userPrompt } = buildPlanPrompt(goalRow.goals);
    
            // 6. Call OpenAI API
            console.log('Generating new therapy plan via OpenAI...');
            const completion = await openai.chat.completions.create({
                model: "gpt-4o-mini",
                messages: [
                    { role: "system", content: systemPrompt },
                    { role: "user", content: userPrompt }
                ],
                max_tokens: 2000,
                temperature: 0.3
            });
    
            const planText = completion.choices[0].message.content;
    
            // 7. Parse the JSON response
            let planData;
            try {
                planData = JSON.parse(planText);
            } catch (parseError) {
                console.error('Error parsing OpenAI response:', parseError);
                return res.status(500).json({
                    success: false,
                    message: 'Error parsing therapy plan response',
                    error: 'Invalid JSON format from AI response'
                });
            }
    
            // 8. Update sessions_count in therapy_goals table if totalSessions is provided
            if (planData.totalSessions) {
                const { error: updateGoalsError } = await supabase
                    .from('therapy_goals')
                    .update({
                        sessions_count: planData.totalSessions,
                        updated_at: new Date().toISOString()
                    })
                    .eq('patient_id', parseInt(patientId));
    
                if (updateGoalsError) {
                    console.error('Error updating sessions count:', updateGoalsError);
                    // Continue execution even if this fails
                }
            }
    
            // 9. Create session records for each session in the array
            if (planData.sessions && Array.isArray(planData.sessions)) {
                const sessionInserts = planData.sessions.map(session => ({
                    patient_id: parseInt(patientId),
                    consultant_id: userId,
                    plan: session.content || '',
                    created_by: userId,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                }));
    
                const { error: insertError } = await supabase
                    .from('sessions')
                    .insert(sessionInserts);
    
                if (insertError) {
                    console.error('Error inserting session records:', insertError);
                    return res.status(500).json({
                        success: false,
                        message: 'Error creating session records',
                        error: insertError.message
                    });
                }
            }
    
            // 10. Fetch all sessions for this patient and consultant
            const { data: sessions, error: sessionsError } = await supabase
                .from('sessions')
                .select('id, plan, session_notes, soap_notes')
                .eq('patient_id', parseInt(patientId))
                .eq('consultant_id', userId)
                .eq('is_deleted', false)
                .order('created_at', { ascending: true });
    
            if (sessionsError) {
                console.error('Error fetching sessions:', sessionsError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching session records',
                    error: sessionsError.message
                });
            }

            // Fetch the sessions_count from therapy_goals table
            const { data: therapyGoal, error: therapyGoalError } = await supabase
                .from('therapy_goals')
                .select('sessions_count')
                .eq('patient_id', parseInt(patientId))
                .single();

            const sessionsCount = therapyGoal?.sessions_count || null;
            res.status(200).json({
                success: true,
                data: {
                    plan: sessions || [],
                    sessions_count: sessionsCount,
                    patientId: patient.id,
                    patientName: patient.name
                },
                message: 'Therapy plan generated successfully'
            }); */

        } catch (error) {
            console.error('Server error in getTherapyPlan:', error);
            res.status(500).json({
                success: false,
                message: 'Error generating therapy plan',
                error: error.message
            });
        }
    }

        
    
    async updateAssessmentReport(req, res) {
        try {
            const { patientId, formId } = req.params;
            const { assessment_report } = req.body;
            const clinic_id = req.user.clinic_id;
    
            // Validate inputs
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }
    
            if (!formId) {
                return res.status(400).json({
                    success: false,
                    message: 'Form ID is required'
                });
            }
    
            if (!assessment_report || typeof assessment_report !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: 'Assessment report content is required'
                });
            }
    
            // Verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, name, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();
    
            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }
    
            // Find the form response to update
            const { data: formResponse, error: responseError } = await supabase
                .from('form_responses')
                .select(`
                    id,
                    form_id,
                    patient_id,
                    status,
                    forms!inner(
                        name,
                        form_type
                    )
                `)
                .eq('form_id', formId)
                .eq('patient_id', parseInt(patientId))
                .eq('status', 'submitted')
                .order('created_at', { ascending: false })
                .limit(1)
                .single();
    
            if (responseError) {
                if (responseError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'No submitted form response found for this patient and form'
                    });
                }
                
                console.error('Form response query error:', responseError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching form response',
                    error: responseError.message
                });
            }
    
            // Update the assessment report
            const { data: updatedResponse, error: updateError } = await supabase
                .from('form_responses')
                .update({
                    assessment_report: assessment_report,
                    report_generated_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                })
                .eq('id', formResponse.id)
                .select('*')
                .single();
    
            if (updateError) {
                console.error('Error updating assessment report:', updateError);
                return res.status(500).json({
                    success: false,
                    message: 'Error updating assessment report',
                    error: updateError.message
                });
            }
    
            res.status(200).json({
                success: true,
                data: {
                    responseId: updatedResponse.id,
                    formId: updatedResponse.form_id,
                    patientId: updatedResponse.patient_id,
                    formName: formResponse.forms.name,
                    assessmentReport: updatedResponse.assessment_report,
                    reportGeneratedAt: updatedResponse.report_generated_at,
                    updatedAt: updatedResponse.updated_at
                },
                message: 'Assessment report updated successfully'
            });
    
        } catch (error) {
            console.error('Server error in updateAssessmentReport:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating assessment report',
                error: error.message
            });
        }
    }


        
    
    async updateTherapyGoals(req, res) {
        try {
            const { patientId } = req.params;
            const { goals } = req.body;
            const clinic_id = req.user.clinic_id;
    
            // Validate inputs
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }
    
            if (!goals || typeof goals !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: 'Goals content is required'
                });
            }
    
            // Verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, name, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();
    
            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }
    
            // Check if therapy goals already exist for this patient
            const { data: existingGoal, error: existingError } = await supabase
                .from('therapy_goals')
                .select('id')
                .eq('patient_id', parseInt(patientId))
                .single();
    
            let goalRecord;
            let isUpdate = false;
    
            if (existingGoal) {
                // Update existing record
                const { data: updatedGoal, error: updateError } = await supabase
                    .from('therapy_goals')
                    .update({
                        goals: goals,
                        updated_at: new Date().toISOString()
                    })
                    .eq('id', existingGoal.id)
                    .select('*')
                    .single();
    
                if (updateError) {
                    console.error('Error updating therapy goals:', updateError);
                    return res.status(500).json({
                        success: false,
                        message: 'Error updating therapy goals',
                        error: updateError.message
                    });
                }
    
                goalRecord = updatedGoal;
                isUpdate = true;
    
            } else {
                // Create new record
                const { data: newGoal, error: insertError } = await supabase
                    .from('therapy_goals')
                    .insert({
                        patient_id: parseInt(patientId),
                        goals: goals,
                        updated_at: new Date().toISOString()
                    })
                    .select('*')
                    .single();
    
                if (insertError) {
                    console.error('Error creating therapy goals:', insertError);
                    return res.status(500).json({
                        success: false,
                        message: 'Error creating therapy goals',
                        error: insertError.message
                    });
                }
    
                goalRecord = newGoal;
                isUpdate = false;
            }
    
            res.status(200).json({
                success: true,
                data: {
                    goalId: goalRecord.id,
                    patientId: goalRecord.patient_id,
                    patientName: patient.name,
                    goals: goalRecord.goals,
                    createdAt: goalRecord.created_at,
                    updatedAt: goalRecord.updated_at,
                    isUpdate: isUpdate
                },
                message: isUpdate ? 'Therapy goals updated successfully' : 'Therapy goals created successfully'
            });
    
        } catch (error) {
            console.error('Server error in updateTherapyGoals:', error);
            res.status(500).json({
                success: false,
                message: 'Error saving therapy goals',
                error: error.message
            });
        }
    }

        
    
    async updateSessionPlan(req, res) {
        try {
            const { patientId, sessionId } = req.params;
            const { plan } = req.body;
            const clinic_id = req.user.clinic_id;
            const userId = req.user.id;

            // Validate inputs
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }

            if (!sessionId || isNaN(parseInt(sessionId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid session ID is required'
                });
            }

            if (!plan || typeof plan !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: 'Plan content is required'
                });
            }

            // Verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, name, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();

            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }

            // Find and validate the session
            const { data: session, error: sessionError } = await supabase
                .from('sessions')
                .select('id, patient_id, consultant_id, plan, is_deleted')
                .eq('id', parseInt(sessionId))
                .eq('patient_id', parseInt(patientId))
                .eq('consultant_id', userId)
                .eq('is_deleted', false)
                .single();

            if (sessionError) {
                if (sessionError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Session not found or you do not have permission to edit this session'
                    });
                }
                
                console.error('Session validation error:', sessionError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating session',
                    error: sessionError.message
                });
            }

            // Update the session plan
            const { data: updatedSession, error: updateError } = await supabase
                .from('sessions')
                .update({
                    plan: plan,
                    updated_by: userId,
                    updated_at: new Date().toISOString()
                })
                .eq('id', parseInt(sessionId))
                .select('id, patient_id, consultant_id, plan, updated_at')
                .single();

            if (updateError) {
                console.error('Error updating session plan:', updateError);
                return res.status(500).json({
                    success: false,
                    message: 'Error updating session plan',
                    error: updateError.message
                });
            }

            res.status(200).json({
                success: true,
                data: {
                    sessionId: updatedSession.id,
                    patientId: updatedSession.patient_id,
                    patientName: patient.name,
                    consultantId: updatedSession.consultant_id,
                    plan: updatedSession.plan,
                    updatedAt: updatedSession.updated_at
                },
                message: 'Session plan updated successfully'
            });

        } catch (error) {
            console.error('Server error in updateSessionPlan:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating session plan',
                error: error.message
            });
        }
    }

        
    
    async updateSessionNotes(req, res) {
        try {
            const { patientId, sessionId } = req.params;
            const { session_notes } = req.body;
            const clinic_id = req.user.clinic_id;
            const userId = req.user.id;

            // Validate inputs
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }

            if (!sessionId || isNaN(parseInt(sessionId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid session ID is required'
                });
            }

            if (session_notes === undefined || session_notes === null) {
                return res.status(400).json({
                    success: false,
                    message: 'Session notes content is required'
                });
            }

            // Verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, name, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();

            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }

            // Find and validate the session
            const { data: session, error: sessionError } = await supabase
                .from('sessions')
                .select('id, patient_id, consultant_id, session_notes, is_deleted')
                .eq('id', parseInt(sessionId))
                .eq('patient_id', parseInt(patientId))
                .eq('consultant_id', userId)
                .eq('is_deleted', false)
                .single();

            if (sessionError) {
                if (sessionError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Session not found or you do not have permission to edit this session'
                    });
                }
                
                console.error('Session validation error:', sessionError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating session',
                    error: sessionError.message
                });
            }

            // Update the session notes
            const { data: updatedSession, error: updateError } = await supabase
                .from('sessions')
                .update({
                    session_notes: session_notes,
                    updated_by: userId,
                    updated_at: new Date().toISOString()
                })
                .eq('id', parseInt(sessionId))
                .select('id, patient_id, consultant_id, session_notes, updated_at')
                .single();

            if (updateError) {
                console.error('Error updating session notes:', updateError);
                return res.status(500).json({
                    success: false,
                    message: 'Error updating session notes',
                    error: updateError.message
                });
            }

            res.status(200).json({
                success: true,
                data: {
                    sessionId: updatedSession.id,
                    patientId: updatedSession.patient_id,
                    patientName: patient.name,
                    consultantId: updatedSession.consultant_id,
                    session_notes: updatedSession.session_notes,
                    updatedAt: updatedSession.updated_at
                },
                message: 'Session notes updated successfully'
            });

        } catch (error) {
            console.error('Server error in updateSessionNotes:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating session notes',
                error: error.message
            });
        }
    }
    
        
    
    async updateSessionSoapNotes(req, res) {
        try {
            const { patientId, sessionId } = req.params;
            const { soap_notes } = req.body;
            const clinic_id = req.user.clinic_id;
            const userId = req.user.id;

            // Validate inputs
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }

            if (!sessionId || isNaN(parseInt(sessionId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid session ID is required'
                });
            }

            if (soap_notes === undefined || soap_notes === null) {
                return res.status(400).json({
                    success: false,
                    message: 'SOAP notes content is required'
                });
            }

            // Verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, name, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();

            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }

            // Find and validate the session
            const { data: session, error: sessionError } = await supabase
                .from('sessions')
                .select('id, patient_id, consultant_id, soap_notes, is_deleted')
                .eq('id', parseInt(sessionId))
                .eq('patient_id', parseInt(patientId))
                .eq('consultant_id', userId)
                .eq('is_deleted', false)
                .single();

            if (sessionError) {
                if (sessionError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Session not found or you do not have permission to edit this session'
                    });
                }
                
                console.error('Session validation error:', sessionError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating session',
                    error: sessionError.message
                });
            }

            // Update the SOAP notes
            const { data: updatedSession, error: updateError } = await supabase
                .from('sessions')
                .update({
                    soap_notes: soap_notes,
                    updated_by: userId,
                    updated_at: new Date().toISOString()
                })
                .eq('id', parseInt(sessionId))
                .select('id, patient_id, consultant_id, soap_notes, updated_at')
                .single();

            if (updateError) {
                console.error('Error updating SOAP notes:', updateError);
                return res.status(500).json({
                    success: false,
                    message: 'Error updating SOAP notes',
                    error: updateError.message
                });
            }

            res.status(200).json({
                success: true,
                data: {
                    sessionId: updatedSession.id,
                    patientId: updatedSession.patient_id,
                    patientName: patient.name,
                    consultantId: updatedSession.consultant_id,
                    soap_notes: updatedSession.soap_notes,
                    updatedAt: updatedSession.updated_at
                },
                message: 'SOAP notes updated successfully'
            });

        } catch (error) {
            console.error('Server error in updateSessionSoapNotes:', error);
            res.status(500).json({
                success: false,
                message: 'Error updating SOAP notes',
                error: error.message
            });
        }
    }
    
    
    
    
    async getAddNewSession(req, res) {
        try {
            const { patientId } = req.params;
            const clinic_id = req.user.clinic_id;
            const userId = req.user.id;

            // Validate patient ID
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }

            // Verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, name, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();

            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }

            // Create a new session record
            const { data: newSession, error: insertError } = await supabase
                .from('sessions')
                .insert({
                    patient_id: parseInt(patientId),
                    consultant_id: userId,
                    session_date: null,
                    start_time: null,
                    end_time: null,
                    started_at: null,
                    ended_at: null,
                    plan: null,
                    session_notes: null,
                    soap_notes: null,
                    created_by: userId,
                    created_at: new Date().toISOString(),
                    updated_by: userId,
                    updated_at: new Date().toISOString(),
                    is_deleted: false
                })
                .select('id, plan, session_notes, soap_notes')
                .single();

            if (insertError) {
                console.error('Error creating new session:', insertError);
                return res.status(500).json({
                    success: false,
                    message: 'Error creating new session',
                    error: insertError.message
                });
            }

            res.status(201).json({
                success: true,
                data: {
                    id: newSession.id,
                    plan: newSession.plan,
                    session_notes: newSession.session_notes,
                    soap_notes: newSession.soap_notes
                },
                message: 'New session created successfully'
            });

        } catch (error) {
            console.error('Server error in getAddNewSession:', error);
            res.status(500).json({
                success: false,
                message: 'Error creating new session',
                error: error.message
            });
        }
    }
    
    
        
    async getAssessments(req, res) {
        try {
            const { patientId, departmentId } = req.params;
            const clinic_id = req.user.clinic_id;
    
            // Validate patient ID

            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }

            // Validate department ID
            if (!departmentId || isNaN(parseInt(departmentId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid department ID is required'
                });
            }
    
            // Verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, name, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();
    
            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }
    
            // Verify the patient is assigned to the specified department
            const { data: patientDepartment, error: deptError } = await supabase
                .from('patient_department_assignment')
                .select(`
                    department_id,
                    departments!inner(
                        id,
                        name
                    )
                `)
                .eq('patient_id', parseInt(patientId))
                .eq('department_id', parseInt(departmentId))
                .eq('is_active', true)
                .single();
    
            if (deptError) {
                if (deptError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient is not assigned to this department'
                    });
                }
                
                console.error('Department assignment query error:', deptError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching patient department assignment',
                    error: deptError.message
                });
            }
    
            // Get all forms (both active and inactive) for this specific department
            const { data: departmentForms, error: formsError } = await supabase
                .from('forms')
                .select(`
                    id,
                    name,
                    is_active,
                    is_deleted,
                    workspace_id,
                    workspaces!inner(
                        department_id,
                        departments!inner(
                            id,
                            name
                        )
                    )
                `)
                .eq('workspaces.department_id', parseInt(departmentId))
                .eq('form_type', 'Assessment');

            if (formsError) {
                console.error('Forms query error:', formsError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching department forms',
                    error: formsError.message
                });
            }
    
            // Get all form responses for this patient (including responses to inactive forms)
            const formIds = (departmentForms || []).map(form => form.id);
            let patientResponses = [];

            if (formIds.length > 0) {
                const { data: responses, error: responsesError } = await supabase
                    .from('form_responses')
                    .select('id, form_id, status, created_at, updated_at')
                    .eq('patient_id', parseInt(patientId))
                    .in('form_id', formIds)
                    .order('created_at', { ascending: false }); // Latest first

                if (responsesError) {
                    console.error('Form responses query error:', responsesError);
                    return res.status(500).json({
                        success: false,
                        message: 'Error fetching form responses',
                        error: responsesError.message
                    });
                }

                patientResponses = responses || [];
            }

    
            
            // Create a map of form responses by form_id (grouped by form)
            const responsesByFormId = patientResponses.reduce((acc, response) => {
                if (!acc[response.form_id]) {
                    acc[response.form_id] = [];
                }
                acc[response.form_id].push({
                    responseId: response.id,
                    status: response.status,
                    createdAt: response.created_at,
                    updatedAt: response.updated_at
                });
                return acc;
            }, {});

            // Create department structure for the specific department
            const department = {
                id: patientDepartment.departments.id,
                name: patientDepartment.departments.name,
                available: [],
                completed: []
            };
    
            // Categorize forms for this department
            (departmentForms || []).forEach(form => {
                const formInfo = {
                    id: form.id,
                    name: form.name,
                    isActive: form.is_active
                };

                const formResponses = responsesByFormId[form.id] || [];
                
                if (formResponses.length > 0) {
                    // Add to available only if form is active
                    if (form.is_active && !form.is_deleted) {
                        const latestResponse = formResponses[0];
                        const availableForm = {
                            ...formInfo,
                            responseId: latestResponse.responseId,
                            status: latestResponse.status,
                            lastSubmittedAt: latestResponse.createdAt
                        };
                        department.available.push(availableForm);
                    }
                    
                    // Add all responses to completed regardless of form's active status
                    formResponses.forEach(response => {
                        const completedForm = {
                            ...formInfo,
                            responseId: response.responseId,
                            status: response.status,
                            createdAt: response.createdAt,
                            updatedAt: response.updatedAt
                        };
                        department.completed.push(completedForm);
                    });
                } else if (form.is_active && !form.is_deleted) {
                    // Only add to available if form is active and has no responses
                    department.available.push(formInfo);
                }
            });
    
            res.status(200).json({
                success: true,
                data: {
                    available: department.available,
                    completed: department.completed,
                },
                
            });
    
        } catch (error) {
            console.error('Server error in getAssessments:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching patient assessments',
                error: error.message
            });
        }
    }
    

        
    async getProgress(req, res) {
        try {
            const { patientId, departmentId } = req.params;
            const clinic_id = req.user.clinic_id;

            // Validate patient ID
            if (!patientId || isNaN(parseInt(patientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }

            // Validate department ID
            if (!departmentId || isNaN(parseInt(departmentId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid department ID is required'
                });
            }

            // Verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, name, clinic_id')
                .eq('id', parseInt(patientId))
                .eq('clinic_id', clinic_id)
                .single();

            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                
                console.error('Patient validation error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }

            // Verify the department exists and patient is assigned to it
            const { data: patientDepartment, error: deptError } = await supabase
                .from('patient_department_assignment')
                .select(`
                    department_id,
                    departments!inner(
                        id,
                        name
                    )
                `)
                .eq('patient_id', parseInt(patientId))
                .eq('department_id', parseInt(departmentId))
                .eq('is_active', true)
                .single();

            if (deptError) {
                if (deptError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient is not assigned to this department'
                    });
                }
                
                console.error('Department assignment query error:', deptError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating department assignment',
                    error: deptError.message
                });
            }

            // For now, return placeholder progress data
            const progressData = {
                progress: "Progress placeholder",
                
            };

            res.status(200).json({
                success: true,
                data: progressData,
                
            });

        } catch (error) {
            console.error('Server error in getProgress:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching patient progress',
                error: error.message
            });
        }
    }

    async deletePatient(req, res) {
        try {
            const { id } = req.params;
            const clinic_id = req.user.clinic_id;
    
            // Validate patient ID
            if (!id || isNaN(parseInt(id))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid patient ID is required'
                });
            }
    
            // Fetch patient and verify access
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, clinic_id, mrn, name')
                .eq('id', parseInt(id))
                .single();
    
            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found'
                    });
                }
                console.error('Patient query error:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching patient',
                    error: patientError.message
                });
            }
    
            // Check clinic access
            if (patient.clinic_id !== clinic_id) {
                return res.status(403).json({
                    success: false,
                    message: 'Access denied: Patient does not belong to your clinic'
                });
            }

            // Delete all sessions for this patient before deleting the patient record
            const { error: sessionDeleteError } = await supabase
                .from('sessions')
                .delete()
                .eq('patient_id', parseInt(id));

            if (sessionDeleteError) {
                console.error('Session deletion error:', sessionDeleteError);
                return res.status(500).json({
                    success: false,
                    message: 'Error deleting patient sessions',
                    error: sessionDeleteError.message
                });
            }
    
            // Delete patient (CASCADE will handle related records)
            const { error: deleteError } = await supabase
                .from('patients')
                .delete()
                .eq('id', parseInt(id));
    
            if (deleteError) {
                console.error('Patient deletion error:', deleteError);
                return res.status(500).json({
                    success: false,
                    message: 'Error deleting patient',
                    error: deleteError.message
                });
            }
    
            res.status(200).json({
                success: true,
                data: {
                    patientId: patient.id,
                    mrn: patient.mrn,
                    name: patient.name,
                    clinicId: patient.clinic_id,
                    deletedAt: new Date().toISOString()
                },
                message: 'Patient successfully deleted'
            });
    
        } catch (error) {
            console.error('Server error in deletePatient:', error);
            res.status(500).json({
                success: false,
                message: 'Error deleting patient',
                error: error.message
            });
        }
    }
    

    

}

module.exports = new patientController();
const { supabase } = require('../../supabaseClient');

class consultantController {
    async getAppointments(req, res) {
        try {
            const consultantId = req.user.id; // Get consultant ID from authenticated user
            const userRole = req.user.role_id; // Get user's role
            
            // Get date from query parameter, default to current date
            const dateParam = req.query.date;
            const filterDate = dateParam ? new Date(dateParam) : new Date();
            
            // Format date to YYYY-MM-DD for filtering
            const startOfDay = new Date(filterDate);
            startOfDay.setHours(0, 0, 0, 0);
            
            const endOfDay = new Date(filterDate);
            endOfDay.setHours(23, 59, 59, 999);
            
            console.log('Filtering appointments for date:', filterDate.toISOString().split('T')[0]);
            console.log('Start of day:', startOfDay.toISOString());
            console.log('End of day:', endOfDay.toISOString());
            console.log('User role:', userRole);
            
            // Build query based on user role
            let query = supabase
                .from('appointments')
                .select(`
                    id,
                    start_time,
                    end_time,
                    metadata,
                    consultant_id,
                    patients (
                        id,
                        mrn,
                        name,
                        dob,
                        gender,
                        phone,
                        email
                    ),
                    users!appointments_consultant_id_fkey (
                        id,
                        name
                    )
                `)
                .gte('start_time', startOfDay.toISOString())
                .lte('start_time', endOfDay.toISOString())
                .order('start_time', { ascending: true });

            // If user role is not 5, filter by consultant_id
            if (userRole !== 5) {
                query = query.eq('consultant_id', consultantId);
            } else {
                // For role 5, show all appointments in the same clinic
                query = query.eq('clinic_id', req.user.clinic_id);
            }

            const { data: appointments, error } = await query;

            if (error) {
                console.error('Database error:', error);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching appointments from database',
                    error: error.message
                });
            }

            // Transform the data to match frontend expectations
            const formattedAppointments = appointments.map(appointment => {
                const patient = appointment.patients;
                const consultant = appointment.users;
                const appointmentTime = new Date(appointment.start_time).toLocaleTimeString('en-US', {
                    hour: 'numeric',
                    minute: '2-digit',
                    hour12: true
                });

                // Calculate age from date of birth
                const age = patient.dob ? 
                    Math.floor((new Date() - new Date(patient.dob)) / (365.25 * 24 * 60 * 60 * 1000)) : 
                    null;

                return {
                    id: appointment.id,
                    patient_id: appointment.patients.id,
                    name: patient.name,
                    mrn: patient.mrn,
                    age: age,
                    appointmentTime: appointmentTime,
                    startTime: appointment.start_time,
                    endTime: appointment.end_time,
                    phone: patient.phone,
                    email: patient.email,
                    gender: patient.gender,
                    // Include consultant info for role 5 users
                    ...(userRole === 5 && {
                        consultantId: appointment.consultant_id,
                        consultantName: consultant?.name || 'Unknown Consultant'
                    })
                };
            });

            res.status(200).json(formattedAppointments);
        } catch (error) {
            console.error('Server error:', error);
            res.status(500).json({
                success: false,
                message: 'Error fetching appointments',
                error: error.message
            });
        }
    }

        
    
        
    
    
    
    

    

    async postAppointment(req, res) {
        try {
            const {
                patient_id,
                start_time,
                end_time,
                metadata
            } = req.body;

            // Get consultant_id and clinic_id from authenticated user
            const consultant_id = req.user.id;
            const clinic_id = req.user.clinic_id;

            // Validate required fields
            if (!patient_id || !start_time) {
                return res.status(400).json({
                    success: false,
                    message: 'Patient ID and start time are required fields'
                });
            }

            // Validate that patient exists and belongs to the same clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, clinic_id')
                .eq('id', patient_id)
                .eq('clinic_id', clinic_id)
                .single();

            if (patientError) {
                if (patientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Patient not found or does not belong to your clinic'
                    });
                }
                console.error('Error checking patient:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating patient',
                    error: patientError.message
                });
            }

            // Validate start_time format and convert to proper timestamp
            const startDateTime = new Date(start_time);
            if (isNaN(startDateTime.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: 'Invalid start_time format. Use ISO 8601 format (e.g., 2025-07-16T10:30:00Z)'
                });
            }

            // Validate end_time if provided
            let endDateTime = null;
            if (end_time) {
                endDateTime = new Date(end_time);
                if (isNaN(endDateTime.getTime())) {
                    return res.status(400).json({
                        success: false,
                        message: 'Invalid end_time format. Use ISO 8601 format (e.g., 2025-07-16T11:30:00Z)'
                    });
                }

                // Validate that end_time is after start_time
                if (endDateTime <= startDateTime) {
                    return res.status(400).json({
                        success: false,
                        message: 'End time must be after start time'
                    });
                }
            }

            // Check for conflicting appointments for the same consultant
            const { data: conflictingAppointments, error: conflictError } = await supabase
                .from('appointments')
                .select('id')
                .eq('consultant_id', consultant_id)
                .gte('start_time', startDateTime.toISOString())
                .lt('start_time', endDateTime ? endDateTime.toISOString() : new Date(startDateTime.getTime() + 60 * 60 * 1000).toISOString());

            if (conflictError) {
                console.error('Error checking conflicts:', conflictError);
                return res.status(500).json({
                    success: false,
                    message: 'Error checking appointment conflicts',
                    error: conflictError.message
                });
            }

            if (conflictingAppointments && conflictingAppointments.length > 0) {
                return res.status(409).json({
                    success: false,
                    message: 'Appointment time conflicts with existing appointment'
                });
            }

            // Insert new appointment
            const { data: newAppointment, error: insertError } = await supabase
                .from('appointments')
                .insert([{
                    patient_id,
                    consultant_id,
                    clinic_id,
                    start_time: startDateTime.toISOString(),
                    end_time: endDateTime ? endDateTime.toISOString() : null,
                    metadata: metadata || null
                }])
                .select(`
                    id,
                    patient_id,
                    consultant_id,
                    clinic_id,
                    start_time,
                    end_time,
                    metadata,
                    patients (
                        id,
                        mrn,
                        name
                    )
                `)
                .single();

            if (insertError) {
                console.error('Database error:', insertError);
                return res.status(500).json({
                    success: false,
                    message: 'Error creating appointment record',
                    error: insertError.message
                });
            }

            res.status(201).json({
                success: true,
                message: 'Appointment created successfully',
                appointment: newAppointment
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


    async assignDepartmentsToClients(req, res) {
        try {
            const clinic_id = req.user.clinic_id;
            const user_id = req.user.id;
            const specificDepartmentIds = [8, 9, 11];  // Fixed department IDs
    
            // Fetch all patients for the clinic
            const { data: patients, error: patientError } = await supabase
                .from('patients')
                .select('id')
                .eq('clinic_id', clinic_id);
    
            if (patientError) {
                console.error('Error fetching patients:', patientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching patients',
                    error: patientError.message
                });
            }
    
            // Create assignments array for specific departments
            let assignments = [];
            for (const patient of patients) {
                for (const deptId of specificDepartmentIds) {
                    assignments.push({
                        patient_id: patient.id,
                        department_id: deptId,
                        assigned_by: user_id,
                        is_active: true
                    });
                }
            }
    
            // Insert assignments, ignoring conflicts
            const { data: newAssignments, error: assignError } = await supabase
                .from('patient_department_assignment')
                .upsert(assignments, {
                    onConflict: 'patient_id,department_id',
                    ignoreDuplicates: true
                });
    
            if (assignError) {
                console.error('Error creating assignments:', assignError);
                return res.status(500).json({
                    success: false,
                    message: 'Error creating department assignments',
                    error: assignError.message
                });
            }
    
            res.status(200).json({
                success: true,
                message: 'Department assignments completed successfully',
                assignmentsCreated: assignments.length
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



}

module.exports = new consultantController();
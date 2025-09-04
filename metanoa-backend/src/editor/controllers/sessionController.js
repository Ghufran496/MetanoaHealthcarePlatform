const { supabase } = require('../../supabaseClient');

// OpenAI client not initialized at boot; not used in this controller currently

const OpenAI = require('openai');
const { buildSessionPlanPrompt } = require('../prompts/sessionPlanPrompt');
const { buildSoapNotesPrompt } = require('../prompts/soapNotesPrompt');

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});


class SessionController {
    
    async addSession(req, res) {
        try {
            const { clientId, departmentId } = req.params;
            const { selectedDate, startTime, endTime, sessionDescription, selectedGoals } = req.body;
            const userId = req.user.id; // Assuming user ID is available from authentication middleware

            // Validate required fields
            if (!clientId) {
                return res.status(400).json({
                    success: false,
                    message: 'Client ID is required'
                });
            }

            if (!startTime || !endTime || !sessionDescription) {
                return res.status(400).json({
                    success: false,
                    message: 'Start time, end time, and session description are required'
                });
            }

            // Parse the selected date if provided, otherwise use current date
            let sessionDate = null;
            if (selectedDate) {
                sessionDate = new Date(selectedDate).toISOString().split('T')[0]; // Extract date part only
            } else {
                sessionDate = new Date().toISOString().split('T')[0]; // Use current date
            }

            // Insert the session into the sessions table
            const { data: sessionData, error: sessionError } = await supabase
                .from('sessions')
                .insert({
                    patient_id: parseInt(clientId),
                    consultant_id: userId,
                    department_id: parseInt(departmentId),
                    session_date: sessionDate,
                    start_time: startTime,
                    end_time: endTime,
                    plan: sessionDescription,
                    created_by: userId,
                    updated_by: userId
                })
                .select()
                .single();

            if (sessionError) {
                console.error('Error creating session:', sessionError);
                return res.status(500).json({
                    success: false,
                    message: 'Failed to create session',
                    error: sessionError.message
                });
            }

            // If there are selected goals, insert them into session_goals table
            if (selectedGoals && selectedGoals.length > 0) {
                const sessionGoalsData = selectedGoals.map(goalId => ({
                    session_id: sessionData.id,
                    goal_id: parseInt(goalId),
                    created_by: userId,
                    updated_by: userId
                }));

                const { error: goalsError } = await supabase
                    .from('session_goals')
                    .insert(sessionGoalsData);

                if (goalsError) {
                    console.error('Error linking goals to session:', goalsError);
                    // Note: We might want to rollback the session creation here
                    // For now, we'll just log the error and continue
                    return res.status(500).json({
                        success: false,
                        message: 'Session created but failed to link goals',
                        error: goalsError.message,
                        sessionId: sessionData.id
                    });
                }
            }

            // Return success response
            res.status(201).json({
                success: true,
                message: 'Session created successfully',
                data: {
                    sessionId: sessionData.id,
                    patientId: sessionData.patient_id,
                    consultantId: sessionData.consultant_id,
                    sessionDate: sessionData.session_date,
                    startTime: sessionData.start_time,
                    endTime: sessionData.end_time,
                    plan: sessionData.plan,
                    linkedGoals: selectedGoals ? selectedGoals.length : 0
                }
            });

        } catch (error) {
            console.error('Error in addSession:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

        
    
        
    
    async getSessionsByClient(req, res) {
        try {
            const { clientId, departmentId } = req.params;

            // Validate required fields
            if (!clientId) {
                return res.status(400).json({
                    success: false,
                    message: 'Client ID is required'
                });
            }

            if (!departmentId) {
                return res.status(400).json({
                    success: false,
                    message: 'Department ID is required'
                });
            }

            // Fetch sessions for the client filtered by department_id
            const { data: sessionsData, error: sessionsError } = await supabase
                .from('sessions')
                .select(`
                    id,
                    session_date,
                    start_time,
                    end_time,
                    consultant_id,
                    users!fk_consultant (
                        name
                    )
                `)
                .eq('patient_id', parseInt(clientId))
                .eq('department_id', parseInt(departmentId))
                .eq('is_deleted', false)
                .order('session_date', { ascending: false })
                .order('id', { ascending: false });

            if (sessionsError) {
                console.error('Error fetching sessions:', sessionsError);
                return res.status(500).json({
                    success: false,
                    message: 'Failed to fetch sessions',
                    error: sessionsError.message
                });
            }

            // Format the sessions data according to the required structure
            const formattedSessions = sessionsData.map((session, index) => ({
                id: session.id,

                header: `Session ${sessionsData.length - index}`, // Session numbering in reverse order
                type: session.start_time ? `${session.session_date} ${session.start_time}` : session.session_date, // Include start time with date
                status: "Scheduled", // All sessions are "Scheduled"
                target: "", // Empty string as requested
                limit: "", // Empty string as requested
                reviewer: session.users?.name || "Unknown" // Consultant name as reviewer

            }));

            // Return success response
            res.status(200).json({
                success: true,
                message: 'Sessions fetched successfully',
                data: formattedSessions
            });

        } catch (error) {
            console.error('Error in getSessionsByClient:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }
    
        
    
    async getSessionById(req, res) {
        try {
            const { sessionId } = req.params;
    
            // Validate required fields
            if (!sessionId) {
                return res.status(400).json({
                    success: false,
                    message: 'Session ID is required'
                });
            }
    
            // Fetch the session data
            const { data: sessionData, error: sessionError } = await supabase
                .from('sessions')
                .select(`
                    id,
                    session_date,
                    start_time,
                    end_time,
                    plan,
                    session_notes,
                    soap_notes
                `)
                .eq('id', parseInt(sessionId))
                .eq('is_deleted', false)
                .single();
    
            if (sessionError) {
                console.error('Error fetching session:', sessionError);
                return res.status(500).json({
                    success: false,
                    message: 'Failed to fetch session',
                    error: sessionError.message
                });
            }
    
            if (!sessionData) {
                return res.status(404).json({
                    success: false,
                    message: 'Session not found'
                });
            }
    
            // Fetch the associated goal IDs from session_goals table
            const { data: sessionGoals, error: goalsError } = await supabase
                .from('session_goals')
                .select('goal_id')
                .eq('session_id', parseInt(sessionId))
                .eq('is_deleted', false);
    
            if (goalsError) {
                console.error('Error fetching session goals:', goalsError);
                return res.status(500).json({
                    success: false,
                    message: 'Failed to fetch session goals',
                    error: goalsError.message
                });
            }
    
            // Extract goal IDs into an array
            const goals = sessionGoals ? sessionGoals.map(sg => sg.goal_id) : [];
    
            // Return success response with session data and goals
            res.status(200).json({
                success: true,
                message: 'Session fetched successfully',
                data: {
                    sessionDate: sessionData.session_date,
                    startTime: sessionData.start_time,
                    endTime: sessionData.end_time,
                    plan: sessionData.plan,
                    sessionNotes: sessionData.session_notes,
                    soapNotes: sessionData.soap_notes,
                    goals: goals
                }
            });
    
        } catch (error) {
            console.error('Error in getSessionById:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }
    
    async updateSession(req, res) {
        try {
            const { sessionId } = req.params;
            const { sessionDate, startTime, endTime, plan, sessionNotes, goals } = req.body;
            const userId = req.user.id; // Assuming user ID is available from authentication middleware

            // Validate required fields
            if (!sessionId) {
                return res.status(400).json({
                    success: false,
                    message: 'Session ID is required'
                });
            }

            // Validate that the session exists and is not deleted
            const { data: existingSession, error: sessionCheckError } = await supabase
                .from('sessions')
                .select('id, patient_id, consultant_id')
                .eq('id', parseInt(sessionId))
                .eq('is_deleted', false)
                .single();

            if (sessionCheckError || !existingSession) {
                return res.status(404).json({
                    success: false,
                    message: 'Session not found'
                });
            }

            // Update the session in the sessions table
            const updateData = {
                updated_by: userId,
                updated_at: new Date().toISOString()
            };

            // Add fields to update only if they are provided
            if (sessionDate) updateData.session_date = sessionDate;
            if (startTime) updateData.start_time = startTime;
            if (endTime) updateData.end_time = endTime;
            if (plan !== undefined) updateData.plan = plan;
            if (sessionNotes !== undefined) updateData.session_notes = sessionNotes;

            const { data: updatedSession, error: updateError } = await supabase
                .from('sessions')
                .update(updateData)
                .eq('id', parseInt(sessionId))
                .select()
                .single();

            if (updateError) {
                console.error('Error updating session:', updateError);
                return res.status(500).json({
                    success: false,
                    message: 'Failed to update session',
                    error: updateError.message
                });
            }

            // Initialize variables for goals tracking
            let goalsToRemove = [];
            let goalsToAdd = [];

            // Handle goals update if goals array is provided
            if (goals && Array.isArray(goals)) {
                // First, get existing goal IDs for this session
                const { data: existingGoals, error: existingGoalsError } = await supabase
                    .from('session_goals')
                    .select('goal_id')
                    .eq('session_id', parseInt(sessionId))
                    .eq('is_deleted', false);

                if (existingGoalsError) {
                    console.error('Error fetching existing goals:', existingGoalsError);
                    return res.status(500).json({
                        success: false,
                        message: 'Failed to fetch existing goals',
                        error: existingGoalsError.message
                    });
                }

                const existingGoalIds = existingGoals ? existingGoals.map(g => g.goal_id) : [];
                const newGoalIds = goals.map(id => parseInt(id));

                // Find goals to remove (existing but not in new array)
                goalsToRemove = existingGoalIds.filter(id => !newGoalIds.includes(id));

                // Find goals to add (in new array but not existing)
                goalsToAdd = newGoalIds.filter(id => !existingGoalIds.includes(id));

                // Remove goals that are no longer selected
                if (goalsToRemove.length > 0) {
                    const { error: removeError } = await supabase
                        .from('session_goals')
                        .delete()
                        .eq('session_id', parseInt(sessionId))
                        .in('goal_id', goalsToRemove)
                        .eq('is_deleted', false);

                    if (removeError) {
                        console.error('Error removing goals:', removeError);
                        return res.status(500).json({
                            success: false,
                            message: 'Failed to remove goals from session',
                            error: removeError.message
                        });
                    }
                }

                // Add new goals
                if (goalsToAdd.length > 0) {
                    const sessionGoalsData = goalsToAdd.map(goalId => ({
                        session_id: parseInt(sessionId),
                        goal_id: goalId,
                        created_by: userId,
                        updated_by: userId
                    }));

                    const { error: addError } = await supabase
                        .from('session_goals')
                        .insert(sessionGoalsData);

                    if (addError) {
                        console.error('Error adding goals:', addError);
                        return res.status(500).json({
                            success: false,
                            message: 'Failed to add goals to session',
                            error: addError.message
                        });
                    }
                }
            }

            // Return success response
            res.status(200).json({
                success: true,
                message: 'Session updated successfully',
                data: {
                    sessionId: updatedSession.id,
                    patientId: updatedSession.patient_id,
                    consultantId: updatedSession.consultant_id,
                    sessionDate: updatedSession.session_date,
                    startTime: updatedSession.start_time,
                    endTime: updatedSession.end_time,
                    plan: updatedSession.plan,
                    sessionNotes: updatedSession.session_notes,
                    goalsUpdated: goals ? {
                        removed: goalsToRemove.length,
                        added: goalsToAdd.length,
                        total: goals.length
                    } : null
                }
            });

        } catch (error) {
            console.error('Error in updateSession:', error);
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    async generateSessionPlan(req, res) {
        try {
            const { goals } = req.body;

            // Validate required fields
            if (!goals) {
                return res.status(400).json({
                    success: false,
                    message: 'Goals array is required'
                });
            }

            if (!Array.isArray(goals)) {
                return res.status(400).json({
                    success: false,
                    message: 'Goals must be an array'
                });
            }

            if (goals.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'At least one goal is required'
                });
            }

            // Validate OpenAI API key
            if (!process.env.OPENAI_API_KEY) {
                return res.status(500).json({
                    success: false,
                    message: 'OpenAI API key not configured'
                });
            }

            // Parse goals and create a string with each goal on a new line
            const goalPlan = goals.join('\n');

            // Build prompts using the utility function
            const { systemPrompt, userPrompt } = buildSessionPlanPrompt(goalPlan);

            console.log('[SessionPlan] System prompt:', systemPrompt);
            console.log('[SessionPlan] User prompt:', userPrompt);

            // Call OpenAI API
            const response = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: 0.3,
                max_tokens: 3000
            });

            const llmResponse = response.choices[0]?.message?.content || '';
            console.log('[SessionPlan] Raw LLM response:', llmResponse);

            // Return the plain text response directly
            res.status(200).json({
                success: true,
                message: 'Session plan generated successfully',
                data: {
                    plan: llmResponse
                }
            });

        } catch (error) {
            console.error('Error in generateSessionPlan:', error);
            
            // Handle OpenAI specific errors
            if (error.response?.status === 429) {
                return res.status(429).json({
                    success: false,
                    message: 'OpenAI API rate limit exceeded. Please try again later.'
                });
            }
            
            if (error.response?.status === 401) {
                return res.status(500).json({
                    success: false,
                    message: 'OpenAI API authentication failed'
                });
            }

            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }
    

    async generateSoapNotes(req, res) {
        try {
            const { session_notes } = req.body;

            // Validate required fields
            if (!session_notes) {
                return res.status(400).json({
                    success: false,
                    message: 'Session notes are required'
                });
            }
    
            if (typeof session_notes !== 'string' || session_notes.trim().length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Session notes must be a non-empty string'
                });
            }
    
            // Validate OpenAI API key
            if (!process.env.OPENAI_API_KEY) {
                return res.status(500).json({
                    success: false,
                    message: 'OpenAI API key not configured'
                });
            }

            // Use the modularized prompt builder
            const { systemPrompt, userPrompt } = buildSoapNotesPrompt(session_notes);

            console.log('[SoapNotes] System prompt:', systemPrompt);
            console.log('[SoapNotes] User prompt:', userPrompt);
    
            // Call OpenAI API
            const response = await openai.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: 0.3,
                max_tokens: 2000
            });
    
            const llmResponse = response.choices[0]?.message?.content || '';
            console.log('[SoapNotes] Raw LLM response:', llmResponse);
    
            // Return the response
            res.status(200).json({
                success: true,
                message: 'SOAP notes generated successfully',
                data: {
                    soap_notes: llmResponse
                }
            });
    
        } catch (error) {
            console.error('Error in generateSoapNotes:', error);
            
            // Handle OpenAI specific errors
            if (error.response?.status === 429) {
                return res.status(429).json({
                    success: false,
                    message: 'OpenAI API rate limit exceeded. Please try again later.'
                });
            }
            
            if (error.response?.status === 401) {
                return res.status(500).json({
                    success: false,
                    message: 'OpenAI API authentication failed'
                });
            }
    
            res.status(500).json({
                success: false,
                message: 'Internal server error',
                error: error.message
            });
        }
    }

    async deleteSession(req, res) {
        try {
            const { sessionId } = req.params;
            const userId = req.user.id; // Assuming user ID is available from authentication middleware
    
            // Validate session ID
            if (!sessionId || isNaN(parseInt(sessionId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Session ID is required and must be a number'
                });
            }
    
            // Check if session exists
            const { data: existingSession, error: sessionError } = await supabase
                .from('sessions')
                .select('id')
                .eq('id', parseInt(sessionId))
                .single();
    
            if (sessionError) {
                console.error('Error validating session:', sessionError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating session',
                    error: sessionError.message
                });
            }
    
            if (!existingSession) {
                return res.status(404).json({
                    success: false,
                    message: 'Session not found'
                });
            }
    
            // Hard delete: actually remove the row
            const { error: deleteError } = await supabase
                .from('sessions')
                .delete()
                .eq('id', parseInt(sessionId));
    
            if (deleteError) {
                console.error('Error deleting session:', deleteError);
                return res.status(500).json({
                    success: false,
                    message: 'Failed to delete session',
                    error: deleteError.message
                });
            }
    
            return res.status(200).json({
                success: true,
                message: 'Session deleted successfully'
            });
    
        } catch (error) {
            console.error('Server error in deleteSession:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing delete session request',
                error: error.message
            });
        }
    }


    
    
    


}

module.exports = SessionController;
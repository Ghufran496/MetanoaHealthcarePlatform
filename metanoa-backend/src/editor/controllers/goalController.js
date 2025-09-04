const { supabase } = require('../../supabaseClient');
const OpenAI = require('openai');
const { buildGoalMatchingPrompt, validatePromptResponse, testCases } = require('../prompts/goalMatchingPrompt');
const { buildGoalSummaryPrompt } = require('../prompts/goalSummaryPrompt');


// Defer OpenAI client creation to request time to avoid requiring OPENAI_API_KEY at boot

function gasToTScore(gas) {
    return 50 + 10 * gas;
}

// Helper function to round numbers properly
function roundScore(value) {
    if (value === null || value === undefined) return null;
    // Check if the number is an integer
    if (Number.isInteger(value)) return value;
    // Round to 2 decimal places
    return Math.round(value * 100) / 100;
}

// Function to fetch goals from the database
async function fetchGoalDatabase(clinicId = null, orgId = null, departmentId = null) {
    console.log ("....Fetching goal database...", clinicId, typeof clinicId, orgId, typeof orgId);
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

class GoalController {
    
    async matchGoals(req, res) {
        try {
            const { assessmentInput, frameworkFilter = 'all' } = req.body;

            const userId = req.user?.id || null;
            const clientId = req.body.clientId || null;
            const departmentId = req.body.departmentId || req.user?.dept_id || null;

            // Validate input
            if (!assessmentInput || typeof assessmentInput !== 'string' || !assessmentInput.trim()) {
                return res.status(400).json({
                    success: false,
                    message: 'Assessment input is required'
                });
            }

            // If no OpenAI API key, return the input as a goal
            if (!process.env.OPENAI_API_KEY) {
                // Save the fallback goal to suggested_goals table
                const userId = req.user?.id || null;
                const clientId = req.body.clientId || null;
                const departmentId = req.user?.dept_id || null;
                
                const fallbackGoal = {
                    goal_id: 'new',
                    relevance_score: 10,
                    match_reason: 'Direct input conversion',
                    goal: {
                        id: 'new',
                        assessedNeed: assessmentInput.trim(),
                        smartGoal: assessmentInput.trim(),
                        strategies: '',
                        responsibleTeam: '',
                        domain: '',
                        framework: [],
                        level: ''
                    }
                };

                // Save to suggested_goals table
                if (clientId && departmentId) {
                    const { error: insertError } = await supabase
                        .from('suggested_goals')
                        .insert({
                            client_id: clientId,
                            department_id: departmentId,
                            assessment_input: assessmentInput.trim(),
                            framework_filter: frameworkFilter,
                            suggested_goal: assessmentInput.trim(),
                            relevance_score: 10,
                            match_reason: 'Direct input conversion',
                            metadata: fallbackGoal,
                            created_by: userId
                        });

                    if (insertError) {
                        console.error('Error inserting fallback goal:', insertError);
                    }
                }

                return res.status(200).json({
                    success: true,
                    data: {
                        assessment_input: assessmentInput.trim(),
                        framework_filter: frameworkFilter,
                        goals_searched: 0,
                        clinical_assessment: assessmentInput.trim(),
                        matches: [fallbackGoal],
                        suggested: [],
                        no_match_reason: 'ai-unavailable'
                    }
                });
            }

            // Initialize OpenAI client lazily after validation
            const openAI = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

            // Try to fetch goals from database first, fallback to hard-coded array
            let goalsToUse = goalDatabase; // Default to hard-coded array
            try {
                const dbGoals = await fetchGoalDatabase(req.user?.clinic_id, req.user?.org_id, departmentId);
                if (dbGoals && dbGoals.length > 0) {
                    goalsToUse = dbGoals;
                    console.log(`Using ${dbGoals.length} goals from database`);
                    console.log(dbGoals);
                } else {
                    console.log('No goals found in database, using fallback goals');
                }
            } catch (error) {
                console.error('Error fetching goals from database, using fallback:', error);
            }

            // Filter goals by framework if specified (same logic as React component)
            const filteredGoals = frameworkFilter === 'all'
                ? goalsToUse
                : goalsToUse.filter(goal =>
                    goal.framework?.some(f => f.toLowerCase() === frameworkFilter.toLowerCase())
                );

            if (filteredGoals.length === 0) {
                return res.status(200).json({
                    success: true,
                    data: {
                        assessment_input: assessmentInput.trim(),
                        framework_filter: frameworkFilter,
                        goals_searched: 0,
                        clinical_assessment: 'No goals available for the selected framework',
                        matches: [],
                        suggested: [],
                        no_match_reason: 'No goals found for the specified framework filter',
                        raw_response: ''
                    }
                });
            }

            // Build prompts using the utility function
            const { systemPrompt, userPrompt } = buildGoalMatchingPrompt(
                assessmentInput.trim(),
                frameworkFilter,
                filteredGoals
            );

            //console.log('[GoalMatching] System prompt:', systemPrompt);
            //console.log('[GoalMatching] User prompt:', userPrompt);

            // Call OpenAI API
            const response = await openAI.chat.completions.create({
                model: 'gpt-4o-mini',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: 0.3,
                max_tokens: 2000
            });

            const llmResponse = response.choices[0]?.message?.content || '';
            console.log('[GoalMatching] Raw LLM response:', llmResponse);

            // Parse JSON response
            let parsed = {
                clinical_assessment: '',
                matches: [],
                suggested: [],
                no_match_reason: ''
            };

            try {
                // Try to extract JSON object from response
                const jsonMatch = llmResponse.match(/\{[\s\S]*\}/);
                if (jsonMatch) {
                    parsed = JSON.parse(jsonMatch[0]);
                } else {
                    parsed = JSON.parse(llmResponse);
                }
            } catch (parseError) {
                console.error('Failed to parse LLM JSON response:', parseError);
                return res.status(500).json({
                    success: false,
                    message: 'Invalid response format from AI model',
                    error: parseError.message
                });
            }

            // Validate and clean matches (same logic as React component)
            parsed.matches = Array.isArray(parsed.matches)
                ? parsed.matches.filter(result =>
                    result.goal_id &&
                    filteredGoals.some(goal => goal.id === result.goal_id) &&
                    result.relevance_score >= 6
                ).slice(0, 5).map(result => {
                    // Find the corresponding goal from the database
                    const goal = filteredGoals.find(g => g.id === result.goal_id);
                    return {
                        ...result,
                        // Add the goal details to the match
                        goal: goal ? {
                            id: goal.id,
                            assessedNeed: goal.assessedNeed ?? assessmentInput.trim(),
                            smartGoal: goal.smartGoal,
                            strategies: goal.strategies,
                            responsibleTeam: goal.responsibleTeam,
                            domain: goal.domain,
                            framework: goal.framework,
                            level: goal.level
                        } : null
                    };
                })
                : [];

            // Validate suggested goals
            parsed.suggested = Array.isArray(parsed.suggested) 
                ? parsed.suggested.slice(0, 3) 
                : [];

            
            

            // Store matched goals in the suggested_goals table
            if (parsed.matches.length > 0) {
                for (let i = 0; i < parsed.matches.length; i++) {
                    const match = parsed.matches[i];
                    const matchedGoalText = match.goal?.smartGoal || match.goal?.smart_goal || match.goal?.goal || JSON.stringify(match.goal);
                    const metadata = { ...match };

                    // Insert and get the new row's id
                    const { data: insertedRows, error: insertError } = await supabase
                        .from('suggested_goals')
                        .insert({
                            client_id: clientId,
                            department_id: departmentId,
                            assessment_input: assessmentInput.trim(),
                            framework_filter: frameworkFilter,
                            suggested_goal: matchedGoalText,
                            relevance_score: match.relevance_score || null,
                            match_reason: match.match_reason || null,
                            metadata: metadata,
                            created_by: userId
                        })
                        .select('id')
                        .single();

                    if (insertError) {
                        console.error('Error inserting matched goal:', insertError);
                    } else if (insertedRows && insertedRows.id) {
                        console.log("Inserted matched goal with ID:", insertedRows.id);
                        // Set the id on the match object in parsed.matches
                        if (typeof parsed.matches[i] === 'object') {
                            parsed.matches[i].goal_id = insertedRows.id;
                            // Also update nested goal.id if present
                            if (parsed.matches[i].goal && typeof parsed.matches[i].goal === 'object') {
                                parsed.matches[i].goal.id = insertedRows.id;
                            }
                        } else {
                            // If it's not an object, convert to object with id and value
                            parsed.matches[i] = { id: insertedRows.id, value: parsed.matches[i] };
                        }
                    }
                }
            }

            // Store suggested goals in the suggested_goals table
            if (parsed.suggested.length > 0) {
                for (let i = 0; i < parsed.suggested.length; i++) {
                    const suggestion = parsed.suggested[i];
                    const suggestedGoalText = typeof suggestion === 'string' ? suggestion : (suggestion.smart_goal || suggestion.goal || JSON.stringify(suggestion));
                    const metadata = typeof suggestion === 'object' ? suggestion : { value: suggestion };

                    // Insert and get the new row's id
                    const { data: insertedRows, error: insertError } = await supabase
                        .from('suggested_goals')
                        .insert({
                            client_id: clientId,
                            department_id: departmentId,
                            assessment_input: assessmentInput.trim(),
                            framework_filter: frameworkFilter,
                            suggested_goal: suggestedGoalText,
                            relevance_score: suggestion.relevance_score || null,
                            match_reason: suggestion.match_reason || null,
                            metadata: metadata,
                            created_by: userId
                        })
                        .select('id')
                        .single();

                    if (insertError) {
                        console.error('Error inserting suggested goal:', insertError);
                    } else if (insertedRows && insertedRows.id) {
                        // Set the id on the suggestion object in parsed.suggested
                        if (typeof parsed.suggested[i] === 'object') {
                            parsed.suggested[i].id = insertedRows.id;
                        } else {
                            // If it's a string, convert to object with id and value
                            parsed.suggested[i] = { id: insertedRows.id, value: parsed.suggested[i] };
                        }
                    }
                }
            }

            if (!parsed.matches || parsed.matches.length === 0) {
                const fallbackGoal = {
                    goal_id: 'new',
                    relevance_score: 10,
                    reasoning: parsed.clinical_assessment,
                    goal: {
                        id: 'new',
                        assessedNeed: assessmentInput.trim(),
                        smartGoal: assessmentInput.trim(),
                        strategies: '',
                        responsibleTeam: '',
                        domain: '',
                        framework: [],
                        level: '',
                        reasoning:parsed.clinical_assessment
                    }
                };

                

                // Save the fallback goal to suggested_goals table
                if (clientId && departmentId) {
                    const matchedGoalText = fallbackGoal.goal?.smartGoal || fallbackGoal.goal?.smart_goal || fallbackGoal.goal?.goal || JSON.stringify(fallbackGoal.goal);
                    const metadata = { ...fallbackGoal };

                    const { data:insertedRows, error: insertError } = await supabase
                        .from('suggested_goals')
                        .insert({
                            client_id: clientId,
                            department_id: departmentId,
                            assessment_input: assessmentInput.trim(),
                            framework_filter: frameworkFilter,
                            suggested_goal: matchedGoalText,
                            relevance_score: fallbackGoal.relevance_score || null,
                            match_reason: fallbackGoal.reasoning || null,
                            metadata: metadata,
                            created_by: userId
                        })
                        .select('id')
                        .single();

                    if (insertError) {
                        console.error('Error inserting fallback goal:', insertError);
                    } else if (insertedRows && insertedRows.id) {
                        console.log( ">>>>>>>>",  insertedRows.id);
                        fallbackGoal.goal_id = insertedRows.id;
                        fallbackGoal.goal.id = insertedRows.id;
                    }
                }

                parsed.matches = [fallbackGoal];
                parsed.no_match_reason = 'No matching goals found - converting input to goal';
            }

            // Ensure strings are properly formatted
            parsed.clinical_assessment = typeof parsed.clinical_assessment === 'string' 
                ? parsed.clinical_assessment 
                : '';
            parsed.no_match_reason = typeof parsed.no_match_reason === 'string' 
                ? parsed.no_match_reason 
                : '';

            // If no matches found after OpenAI processing, return input as goal
            

            return res.status(200).json({
                success: true,
                data: {
                    assessment_input: assessmentInput.trim(),
                    framework_filter: frameworkFilter,
                    goals_searched: filteredGoals.length,
                    clinical_assessment: parsed.clinical_assessment,
                    matches: parsed.matches,
                    suggested: parsed.suggested,
                    no_match_reason: parsed.no_match_reason,
                    //raw_response: llmResponse
                }
            });

        } catch (error) {
            console.error('Server error in matchGoals:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing goal matching request',
                error: error.message
            });
        }
    }

    async addGoals(req, res) {
        try {
            const { clientId, departmentId } = req.params;
            const { goals } = req.body;
            const userId = req.user.id;
            const clinicId = req.user.clinic_id;
            
            

            // Validate client ID
            if (!clientId || isNaN(parseInt(clientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid client ID is required'
                });
            }

            // Validate goals array
            if (!goals || !Array.isArray(goals) || goals.length === 0) {
                return res.status(400).json({
                    success: false,
                    message: 'Goals array is required and must not be empty'
                });
            }

            // Validate that user has a department
            if (!departmentId) {
                return res.status(400).json({
                    success: false,
                    message: 'User must be assigned to a department to create goals'
                });
            }

            // Verify the patient exists and belongs to the user's clinic
            const { data: patient, error: patientError } = await supabase
                .from('patients')
                .select('id, clinic_id')
                .eq('id', parseInt(clientId))
                .eq('clinic_id', clinicId)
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

            // Prepare goals for insertion
            const goalsToInsert = goals.map(goal => {
                // Validate required fields for each goal
                if (!goal.smart_goal || !goal.description) {
                    throw new Error('Each goal must have smart_goal and description');
                }

                const goalData = {
                    client_id: parseInt(clientId),
                    department_id: departmentId, // Set department_id from authenticated user
                    smart_goal: goal.smart_goal.trim(),
                    description: goal.description.trim(),
                    assessment_id: goal.assessment_id ? goal.assessment_id : null,
                    created_by: userId,
                    updated_by: userId,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                };

                // Add metadata to goal_json column if provided
                if (goal.metadata && typeof goal.metadata === 'object') {
                    goalData.goal_json = goal.metadata;
                }

                return goalData;
            });

            // Insert goals into the database
            const { data: insertedGoals, error: insertError } = await supabase
                .from('goals')
                .insert(goalsToInsert)
                .select('*');

            if (insertError) {
                console.error('Goal insertion error:', insertError);
                return res.status(500).json({
                    success: false,
                    message: 'Error inserting goals',
                    error: insertError.message
                });
            }

            return res.status(201).json({
                success: true,
                message: `${insertedGoals.length} goals added successfully`,
                data: {
                    client_id: parseInt(clientId),
                    department_id: departmentId,
                    goals_added: insertedGoals.length,
                    goals: insertedGoals
                }
            });

        } catch (error) {
            console.error('Server error in addGoals:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing add goals request',
                error: error.message
            });
        }
    }

    async getGoals(req, res) {
        try {
            const { clientId, departmentId } = req.params;
            const { status, sessionId } = req.query;
            const userId = req.user.id;
            const clinicId = req.user.clinic_id;
            const authDeptId = req.user.dept_id;

            // Validate client ID
            if (!clientId || isNaN(parseInt(clientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid client ID is required'
                });
            }

            // Validate department ID
            if (!departmentId || isNaN(parseInt(departmentId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid department ID is required'
                });
            }

            // Validate status if provided
            if (status !== undefined && (isNaN(parseInt(status)) || ![0, 1, 2].includes(parseInt(status)))) {
                return res.status(400).json({
                    success: false,
                    message: 'Status must be 0 (draft), 1 (ongoing), or 2 (completed)'
                });
            }

            // Verify the client exists and belongs to the user's clinic
            const { data: client, error: clientError } = await supabase
                .from('patients')
                .select('id, clinic_id')
                .eq('id', parseInt(clientId))
                .eq('clinic_id', clinicId)
                .single();

            if (clientError) {
                if (clientError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Client not found or does not belong to your clinic'
                    });
                }
                console.error('Client validation error:', clientError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating client',
                    error: clientError.message
                });
            }

            // 1. Fetch goals by status (if status is provided)
            let query = supabase
                .from('goals')
                .select(`
                    id,
                    client_id,
                    client_goal,
                    smart_goal,
                    current_gas,
                    current_gas_date,
                    target_gas,
                    target_gas_date,
                    actual_gas,
                    actual_gas_date,
                    goal_importance,
                    goal_difficulty,
                    calculated_weight,
                    description,
                    department_id,
                    is_deleted,
                    created_at,
                    updated_at,
                    created_by,
                    updated_by,
                    goal_status,
                    summary,
                    assessment_id
                `)
                .eq('client_id', parseInt(clientId))
                .eq('department_id', parseInt(departmentId))
                .eq('is_deleted', false);

            if (status !== undefined) {
                query = query.eq('goal_status', parseInt(status));
            }

            const { data: goalsByStatus, error: goalsError } = await query.order('created_at', { ascending: false });

            if (goalsError) {
                console.error('Goals query error:', goalsError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching goals',
                    error: goalsError.message
                });
            }

            // 2. If sessionId is provided, fetch all goals assigned to that session (regardless of status)
            let sessionGoals = [];
            if (sessionId) {
                // Get all goal_ids for this session
                const { data: sessionGoalLinks, error: sessionGoalsError } = await supabase
                    .from('session_goals')
                    .select('goal_id')
                    .eq('session_id', parseInt(sessionId))
                    .eq('is_deleted', false);

                if (sessionGoalsError) {
                    console.error('Session goals query error:', sessionGoalsError);
                    return res.status(500).json({
                        success: false,
                        message: 'Error fetching session goals',
                        error: sessionGoalsError.message
                    });
                }

                const sessionGoalIds = sessionGoalLinks.map(link => link.goal_id);

                if (sessionGoalIds.length > 0) {
                    // Fetch all goals for these IDs (regardless of status)
                    const { data: sessionGoalsData, error: sessionGoalsFetchError } = await supabase
                        .from('goals')
                        .select(`
                            id,
                            client_id,
                            client_goal,
                            smart_goal,
                            current_gas,
                            current_gas_date,
                            target_gas,
                            target_gas_date,
                            actual_gas,
                            actual_gas_date,
                            goal_importance,
                            goal_difficulty,
                            calculated_weight,
                            description,
                            department_id,
                            is_deleted,
                            created_at,
                            updated_at,
                            created_by,
                            updated_by,
                            goal_status,
                            summary,
                            assessment_id
                        `)
                        .in('id', sessionGoalIds)
                        .eq('client_id', parseInt(clientId))
                        .eq('department_id', parseInt(departmentId))
                        .eq('is_deleted', false);

                    if (sessionGoalsFetchError) {
                        console.error('Session goals fetch error:', sessionGoalsFetchError);
                        return res.status(500).json({
                            success: false,
                            message: 'Error fetching session goals',
                            error: sessionGoalsFetchError.message
                        });
                    }
                    sessionGoals = sessionGoalsData;
                }
            }

            // 3. Merge goalsByStatus and sessionGoals, avoiding duplicates
            const allGoalsMap = new Map();
            for (const goal of goalsByStatus) {
                allGoalsMap.set(goal.id, goal);
            }
            for (const goal of sessionGoals) {
                allGoalsMap.set(goal.id, goal); // will overwrite if already present, which is fine
            }
            const allGoals = Array.from(allGoalsMap.values());

            // 4. Format the response

            // Fetch latest review for all goals in one query
            const goalIds = allGoals.map(goal => goal.id);
            let latestReviews = [];
            if (goalIds.length > 0) {
                const { data: reviews, error: reviewError } = await supabase
                    .from('goal_review')
                    .select('goal_id, actual_gas, created_at')
                    .in('goal_id', goalIds)
                    .order('created_at', { ascending: false });

                if (reviewError) {
                    console.error('Error fetching latest reviews:', reviewError);
                    // fallback: latestReviews stays empty
                } else {
                    // Map: goal_id -> latest review (first occurrence due to DESC order)
                    const seen = new Set();
                    latestReviews = reviews.filter(r => {
                        if (seen.has(r.goal_id)) return false;
                        seen.add(r.goal_id);
                        return true;
                    });
                }
            }

            // Helper to get latest actual_gas for a goal
            function getLatestActualGas(goalId) {
                const review = latestReviews.find(r => r.goal_id === goalId);
                return review ? review.actual_gas : null;
            }

            //Fetch assessment name(s)

            const assessmentIds = allGoals
                .map(goal => goal.assessment_id)
                .filter(id => !!id);
            let assessmentNamesMap = {};
            if (assessmentIds.length > 0) {
                const { data: forms, error: formsError } = await supabase
                    .from('forms')
                    .select('id, name')
                    .in('id', assessmentIds);

                if (!formsError && forms) {
                    assessmentNamesMap = forms.reduce((acc, form) => {
                        acc[form.id] = form.name;
                        return acc;
                    }, {});
                }
            }

            //Fetch response_id
            let responseIdMap = {};
            if (assessmentIds.length > 0) {
                // Fetch all relevant form_responses in one query
                const { data: responses, error: responsesError } = await supabase
                    .from('form_responses')
                    .select('id, form_id, patient_id, created_at')
                    .in('form_id', assessmentIds)
                    .eq('patient_id', parseInt(clientId));

                if (!responsesError && responses) {
                    // For each assessment_id, find the latest response (by created_at)
                    responses.forEach(resp => {
                        const key = `${resp.form_id}`;
                        if (
                            !responseIdMap[key] ||
                            new Date(resp.created_at) > new Date(responseIdMap[key].created_at)
                        ) {
                            responseIdMap[key] = resp;
                        }
                    });
                }
            }

            const formattedGoals = allGoals.map(goal => ({
                id: goal.id.toString(),
                assessment_id: goal.assessment_id ? goal.assessment_id : null,
                assessment_name: goal.assessment_id ? (assessmentNamesMap[goal.assessment_id] || "") : "",
                response_id: goal.assessment_id && responseIdMap[goal.assessment_id]
                ? responseIdMap[goal.assessment_id].id
                : null,
                title: goal.smart_goal || "Untitled Goal",
                clientGoal: goal.client_goal || "",
                description: goal.description || "",
                goalStatus: goal.goal_status === 0 ? "draft" :
                    goal.goal_status === 1 ? "ongoing" :
                    goal.goal_status === 2 ? "completed" : "draft",
                goalStatusRaw: goal.goal_status ?? 0,
                currentGas: goal.current_gas !== null ? gasToTScore(goal.current_gas) : "-",
                targetGas: goal.target_gas !== null ? gasToTScore(goal.target_gas) : "-",
                actualGas: (() => {
                    const latestActualGas = getLatestActualGas(goal.id);
                    return latestActualGas !== null && latestActualGas !== undefined
                        ? gasToTScore(latestActualGas)
                        : "-";
                })(),
                importance: goal.goal_importance || "-",
                difficulty: goal.goal_difficulty || "-",
                weight: goal.calculated_weight || "-",
                nextAssessment: goal.target_gas_date ? new Date(goal.target_gas_date).toISOString().split('T')[0] : null,
                assessmentDone: null,
                currentGasDate: goal.current_gas_date ? new Date(goal.current_gas_date).toISOString().split('T')[0] : null,
                targetGasDate: goal.target_gas_date ? new Date(goal.target_gas_date).toISOString().split('T')[0] : null,
                actualGasDate: goal.actual_gas_date ? new Date(goal.actual_gas_date).toISOString().split('T')[0] : null
            }));

            return res.status(200).json({
                success: true,
                data: {
                    client_id: parseInt(clientId),
                    department_id: parseInt(departmentId),
                    goals_count: formattedGoals.length,
                    goals: formattedGoals,
                    authDeptId: authDeptId,
                }
            });

        } catch (error) {
            console.error('Server error in getGoals:', error);
            return res.status(500).json({
                success: false,
                message: 'Error fetching goals',
                error: error.message
            });
        }
    }

    async updateGoal(req, res) {
        try {
            const { goalId } = req.params;
            const { 
                client_goal,
                smart_goal,
                current_gas,
                current_gas_date,
                target_gas,
                target_gas_date,
                actual_gas,
                actual_gas_date,
                goal_importance,
                goal_difficulty,
                calculated_weight,
                description
            } = req.body;
            
            const userId = req.user.id;
            const clinicId = req.user.clinic_id;
    
            // Validate goal ID
            if (!goalId || isNaN(parseInt(goalId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid goal ID is required'
                });
            }
    
            // Verify the goal exists and belongs to a patient in the user's clinic
            const { data: existingGoal, error: goalError } = await supabase
                .from('goals')
                .select(`
                    id,
                    client_id,
                    patients!inner(clinic_id)
                `)
                .eq('id', parseInt(goalId))
                .eq('is_deleted', false)
                .single();
    
            if (goalError) {
                if (goalError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Goal not found'
                    });
                }
                
                console.error('Goal validation error:', goalError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating goal',
                    error: goalError.message
                });
            }
    
            // Verify the goal belongs to a patient in the user's clinic
            if (existingGoal.patients.clinic_id !== clinicId) {
                return res.status(403).json({
                    success: false,
                    message: 'Goal does not belong to your clinic'
                });
            }
    
            // Build update object with only provided fields
            const updateData = {
                updated_by: userId,
                updated_at: new Date().toISOString()
            };
    
            // Add optional fields if provided
            if (client_goal !== undefined) updateData.client_goal = client_goal?.trim() || null;
            if (smart_goal !== undefined) updateData.smart_goal = smart_goal?.trim() || null;
            if (description !== undefined) updateData.description = description?.trim() || null;
    
            // Handle GAS scores (validate range -2 to 2)
            if (current_gas !== undefined) {
                if (current_gas !== null && (current_gas < -2 || current_gas > 2)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Current GAS score must be between -2 and 2'
                    });
                }
                updateData.current_gas = current_gas;
            }
    
            if (target_gas !== undefined) {
                if (target_gas !== null && (target_gas < -2 || target_gas > 2)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Target GAS score must be between -2 and 2'
                    });
                }
                updateData.target_gas = target_gas;
            }
    
            if (actual_gas !== undefined) {
                if (actual_gas !== null && (actual_gas < -2 || actual_gas > 2)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Actual GAS score must be between -2 and 2'
                    });
                }
                updateData.actual_gas = actual_gas;
            }
    
            // Handle importance and difficulty (validate range 1 to 3)
            if (goal_importance !== undefined) {
                if (goal_importance !== null && (goal_importance < 1 || goal_importance > 3)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Goal importance must be between 1 and 3'
                    });
                }
                updateData.goal_importance = goal_importance;
            }
    
            if (goal_difficulty !== undefined) {
                if (goal_difficulty !== null && (goal_difficulty < 1 || goal_difficulty > 3)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Goal difficulty must be between 1 and 3'
                    });
                }
                updateData.goal_difficulty = goal_difficulty;
            }
    
            // Handle calculated weight
            if (calculated_weight !== undefined) {
                updateData.calculated_weight = calculated_weight;
            }
    
            // Handle dates
            if (current_gas_date !== undefined) {
                updateData.current_gas_date = current_gas_date || null;
            }
            if (target_gas_date !== undefined) {
                updateData.target_gas_date = target_gas_date || null;
            }
            if (actual_gas_date !== undefined) {
                updateData.actual_gas_date = actual_gas_date || null;
            }
    
            // Update the goal
            const { data: updatedGoal, error: updateError } = await supabase
                .from('goals')
                .update(updateData)
                .eq('id', parseInt(goalId))
                .select('*')
                .single();
    
            if (updateError) {
                console.error('Goal update error:', updateError);
                return res.status(500).json({
                    success: false,
                    message: 'Error updating goal',
                    error: updateError.message
                });
            }
    
            return res.status(200).json({
                success: true,
                message: 'Goal updated successfully',
                
            });
    
        } catch (error) {
            console.error('Server error in updateGoal:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing update goal request',
                error: error.message
            });
        }
    }

    async getGoalsFromAssessmentReport(req, res) {
        try {
            const { clientId, departmentId } = req.params;

            // Validate client ID and department ID
            if (!clientId || isNaN(parseInt(clientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid client ID is required'
                });
            }
            if (!departmentId || isNaN(parseInt(departmentId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid department ID is required'
                });
            }

            // Get goals from assessment_goals table filtered by client and department
            const { data: assessmentGoals, error: goalsError } = await supabase
                .from('assessment_goals')
                .select('*')
                .eq('client_id', parseInt(clientId))
                .eq('department_id', parseInt(departmentId));

            if (goalsError) {
                console.error('Error fetching assessment goals:', goalsError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching assessment goals',
                    error: goalsError.message
                });
            }

            // Format the response
            const formattedGoals = assessmentGoals?.map(ag => ({
                id: ag.id,
                goal: ag.goal,
                assessment_response_id: ag.assessment_response_id,
                assessment_id: ag.assessment_id,
                department_id: ag.department_id
            })) || [];

            return res.status(200).json({
                success: true,
                data: {
                    client_id: parseInt(clientId),
                    department_id: parseInt(departmentId),
                    goals_count: formattedGoals.length,
                    goals: formattedGoals
                }
            });

        } catch (error) {
            console.error('Server error in getGoalsFromAssessmentReport:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing assessment goals request',
                error: error.message
            });
        }
    }

    async getAIMatchedGoals(req, res) {
        try {
            const { clientId, departmentId } = req.params;

            // Validate client ID and department ID
            if (!clientId || isNaN(parseInt(clientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid client ID is required'
                });
            }
            if (!departmentId || isNaN(parseInt(departmentId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid department ID is required'
                });
            }

            // Get AI matched goals from suggested_goals table for this client and department
            const { data: aiGoals, error: goalsError } = await supabase
                .from('suggested_goals')
                .select('*')
                .eq('client_id', parseInt(clientId))
                .eq('department_id', parseInt(departmentId))
                .order('created_at', { ascending: false }); // <-- Add this line

            if (goalsError) {
                console.error('Error fetching AI matched goals:', goalsError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching AI matched goals',
                    error: goalsError.message
                });
            }

            // Format the response to match frontend expectations
            // Replace the existing formattedGoals mapping in getAIMatchedGoals method:

            const formattedGoals = aiGoals?.map(goal => {
                const meta = goal.metadata || {};
                return {
                    id: goal.id,
                    goal: {
                        id: goal.id.toString(),
                        title: meta.smartGoal || meta.title || goal.suggested_goal || "",
                        smartGoal: meta.smartGoal || meta.title || goal.suggested_goal || "",
                        identifiedNeed: meta.assessedNeed || meta.identifiedNeed || goal.assessment_input || "",
                        strategies: meta.strategies || [],
                        domain: (meta.goal?.domain || meta.domain) ? [(meta.goal?.domain || meta.domain)] : [], // Return empty array if both are null
                        reasoning: meta.reasoning || goal.match_reason || ""
                    }
                };
            }) || [];

            return res.status(200).json({
                success: true,
                data: {
                    client_id: parseInt(clientId),
                    department_id: parseInt(departmentId),
                    goals_count: formattedGoals.length,
                    goals: formattedGoals
                }
            });

        } catch (error) {
            console.error('Server error in getAIMatchedGoals:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing AI matched goals request',
                error: error.message
            });
        }
    }

    async startGoal(req, res) {
        try {
            const { goalId } = req.params;
            const {
                client_goal,
                smart_goal,
                current_gas,
                current_gas_date,
                target_gas,
                target_gas_date,
                goal_importance,
                goal_difficulty,
                calculated_weight
            } = req.body;
    
            const userId = req.user.id;
            const clinicId = req.user.clinic_id;
    
            // Validate goal ID
            if (!goalId || isNaN(parseInt(goalId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid goal ID is required'
                });
            }
    
            // Verify the goal exists and belongs to a patient in the user's clinic
            const { data: existingGoal, error: goalError } = await supabase
                .from('goals')
                .select(`
                    id,
                    client_id,
                    patients!inner(clinic_id)
                `)
                .eq('id', parseInt(goalId))
                .eq('is_deleted', false)
                .single();
    
            if (goalError) {
                if (goalError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Goal not found'
                    });
                }
                
                console.error('Goal validation error:', goalError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating goal',
                    error: goalError.message
                });
            }
    
            // Verify the goal belongs to a patient in the user's clinic
            if (existingGoal.patients.clinic_id !== clinicId) {
                return res.status(403).json({
                    success: false,
                    message: 'Goal does not belong to your clinic'
                });
            }
    
            // Validate GAS scores (range -2 to 2)
            if (current_gas !== undefined && current_gas !== null && (current_gas < -2 || current_gas > 2)) {
                return res.status(400).json({
                    success: false,
                    message: 'Current GAS score must be between -2 and 2'
                });
            }
    
            if (target_gas !== undefined && target_gas !== null && (target_gas < -2 || target_gas > 2)) {
                return res.status(400).json({
                    success: false,
                    message: 'Target GAS score must be between -2 and 2'
                });
            }
    
            // Validate importance and difficulty (range 1 to 3)
            if (goal_importance !== undefined && goal_importance !== null && (goal_importance < 1 || goal_importance > 3)) {
                return res.status(400).json({
                    success: false,
                    message: 'Goal importance must be between 1 and 3'
                });
            }
    
            if (goal_difficulty !== undefined && goal_difficulty !== null && (goal_difficulty < 1 || goal_difficulty > 3)) {
                return res.status(400).json({
                    success: false,
                    message: 'Goal difficulty must be between 1 and 3'
                });
            }
    
            // Prepare update data
            const updateData = {
                goal_status: 1, // Set status to "ongoing"
                updated_by: userId,
                updated_at: new Date().toISOString()
            };
    
            // Add optional fields if provided
            if (client_goal !== undefined) updateData.client_goal = client_goal?.trim() || null;
            if (smart_goal !== undefined) updateData.smart_goal = smart_goal?.trim() || null;
            if (current_gas !== undefined) updateData.current_gas = current_gas;
            if (current_gas_date !== undefined) updateData.current_gas_date = current_gas_date || null;
            if (target_gas !== undefined) updateData.target_gas = target_gas;
            if (target_gas_date !== undefined) updateData.target_gas_date = target_gas_date || null;
            if (goal_importance !== undefined) updateData.goal_importance = goal_importance;
            if (goal_difficulty !== undefined) updateData.goal_difficulty = goal_difficulty;
            if (calculated_weight !== undefined) updateData.calculated_weight = calculated_weight;
    
            // Update the goal
            const { data: updatedGoal, error: updateError } = await supabase
                .from('goals')
                .update(updateData)
                .eq('id', parseInt(goalId))
                .select('*')
                .single();
    
            if (updateError) {
                console.error('Goal update error:', updateError);
                return res.status(500).json({
                    success: false,
                    message: 'Error starting goal',
                    error: updateError.message
                });
            }

            await this.calculateAndUpsertCombinedStaticScores(
                updatedGoal.client_id,
                updatedGoal.department_id
            );
    
            return res.status(200).json({
                success: true,
                message: 'Goal started successfully',
                data: updatedGoal
            });
    
        } catch (error) {
            console.error('Server error in startGoal:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing start goal request',
                error: error.message
            });
        }
    }


    async reviewGoal(req, res) {
        try {
            const { goalId } = req.params;
            const { 
                review_type,
                review_date,
                actual_gas,
                comments 
            } = req.body;
    
            const userId = req.user.id;
            const clinicId = req.user.clinic_id;
            const departmentId = req.user.dept_id; // Get department ID from authenticated user

            // Validate goal ID
            if (!goalId || isNaN(parseInt(goalId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid goal ID is required'
                });
            }
    
            // Validate required fields
            if (!review_type || !['monthly', 'quarterly', 'other'].includes(review_type)) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid review type is required (monthly, quarterly, or other)'
                });
            }
    
            if (!review_date) {
                return res.status(400).json({
                    success: false,
                    message: 'Review date is required'
                });
            }
    
            // Validate GAS score (-2 to 2)
            if (actual_gas !== undefined && actual_gas !== null && (actual_gas < -2 || actual_gas > 2)) {
                return res.status(400).json({
                    success: false,
                    message: 'Actual GAS score must be between -2 and 2'
                });
            }
    
            // Verify the goal exists and belongs to a patient in the user's clinic
            const { data: existingGoal, error: goalError } = await supabase
                .from('goals')
                .select(`
                    id,
                    client_id,
                    patients!inner(clinic_id),
                    current_gas,
                    target_gas
                `)
                .eq('id', parseInt(goalId))
                .eq('is_deleted', false)
                .single();
    
            if (goalError) {
                if (goalError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Goal not found'
                    });
                }
                
                console.error('Goal validation error:', goalError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating goal',
                    error: goalError.message
                });
            }
    
            // Verify the goal belongs to a patient in the user's clinic
            if (existingGoal.patients.clinic_id !== clinicId) {
                return res.status(403).json({
                    success: false,
                    message: 'Goal does not belong to your clinic'
                });
            }
    
            // Create the review entry
            const { data: newReview, error: insertError } = await supabase
                .from('goal_review')
                .insert({
                    goal_id: parseInt(goalId),
                    review_type,
                    review_date,
                    actual_gas,
                    comments: comments?.trim() || null,
                    created_by: userId,
                    updated_by: userId,
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString()
                })
                .select('*')
                .single();
    
            if (insertError) {
                console.error('Review insertion error:', insertError);
                return res.status(500).json({
                    success: false,
                    message: 'Error creating goal review',
                    error: insertError.message
                });
            }

            // Calculate scores after adding the review
            await this.calculateAndUpsertScores(
                parseInt(goalId),
                existingGoal.client_id,
                departmentId,
                review_date
            );

            newReview.baselineGas = existingGoal.current_gas;
            newReview.targetGas = existingGoal.target_gas;

            return res.status(201).json({
                success: true,
                message: 'Goal review added successfully',
                data: newReview
            });
    
        } catch (error) {
            console.error('Server error in reviewGoal:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing goal review request',
                error: error.message
            });
        }
    
    }
    
    async getGoalReviewHistory(req, res) {
        try {
            const { goalId } = req.params;
            const clinicId = req.user.clinic_id;

            // Validate goal ID
            if (!goalId || isNaN(parseInt(goalId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid goal ID is required'
                });
            }

            // Verify the goal exists and fetch required fields
            const { data: existingGoal, error: goalError } = await supabase
                .from('goals')
                .select(`
                    id,
                    client_id,
                    summary,
                    current_gas,
                    current_gas_date,
                    target_gas,
                    target_gas_date,
                    patients!inner(clinic_id)
                `)
                .eq('id', parseInt(goalId))
                .eq('is_deleted', false)
                .single();

            if (goalError) {
                if (goalError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Goal not found'
                    });
                }
                
                console.error('Goal validation error:', goalError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating goal',
                    error: goalError.message
                });
            }

            // Verify the goal belongs to a patient in the user's clinic
            if (existingGoal.patients.clinic_id !== clinicId) {
                return res.status(403).json({
                    success: false,
                    message: 'Goal does not belong to your clinic'
                });
            }

            // Get review history from goal_review table
            const { data: reviewHistory, error: reviewError } = await supabase
                .from('goal_review')
                .select(`
                    id,
                    review_type,
                    review_date,
                    created_at,
                    actual_gas,
                    comments
                `)
                .eq('goal_id', parseInt(goalId))
                .order('created_at', { ascending: false });

            if (reviewError) {
                console.error('Review history query error:', reviewError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching review history',
                    error: reviewError.message
                });
            }

            // Format the response
            const formattedHistory = reviewHistory.map(review => ({
                id: review.id,
                reviewType: review.review_type,
                reviewDate: review.review_date,
                createdAt: review.created_at,
                baseline: gasToTScore(existingGoal.current_gas),
                target: gasToTScore(existingGoal.target_gas),
                actualGas: gasToTScore(review.actual_gas),
                comments: review.comments || ''
            }));

            return res.status(200).json({
                success: true,
                data: {
                    goal_id: parseInt(goalId),
                    summary: existingGoal.summary || '',
                    reviews_count: formattedHistory.length,
                    reviews: formattedHistory
                }
            });

        } catch (error) {
            console.error('Server error in getGoalReviewHistory:', error);
            return res.status(500).json({
                success: false,
                message: 'Error fetching goal review history',
                error: error.message
            });
        }
    }

    async deleteGoalReview(req, res) {
        try {
            const { reviewId } = req.params;
            const clinicId = req.user.clinic_id;
            const departmentId = req.user.dept_id;

            // Fetch review details before deletion
            const { data: review, error: reviewError } = await supabase
                .from('goal_review')
                .select(`
                    id,
                    goal_id,
                    review_date,
                    goals!inner (
                        client_id,
                        patients!inner(clinic_id)
                    )
                `)
                .eq('id', parseInt(reviewId))
                .single();

            if (reviewError) {
                if (reviewError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Review not found'
                    });
                }
                throw reviewError;
            }

            // Verify the review belongs to a goal in user's clinic
            if (review.goals.patients.clinic_id !== clinicId) {
                return res.status(403).json({
                    success: false,
                    message: 'Review does not belong to your clinic'
                });
            }

            // Delete the review
            const { error: deleteError } = await supabase
                .from('goal_review')
                .delete()
                .eq('id', parseInt(reviewId));

            if (deleteError) throw deleteError;

            // Recalculate scores after deletion
            await this.calculateAndUpsertScores(
                review.goal_id,
                review.goals.client_id,
                departmentId,
                review.review_date
            );

            return res.status(200).json({
                success: true,
                message: 'Review deleted successfully'
            });

        } catch (error) {
            console.error('Server error in deleteGoalReview:', error);
            return res.status(500).json({
                success: false,
                message: 'Error deleting goal review',
                error: error.message
            });
        }
    }

    async completeGoal(req, res) {
        try {
            const { goalId } = req.params;
            const userId = req.user.id;
            const clinicId = req.user.clinic_id;
    
            // Validate goal ID
            if (!goalId || isNaN(parseInt(goalId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid goal ID is required'
                });
            }
    
            // Verify the goal exists and belongs to a patient in the user's clinic
            const { data: existingGoal, error: goalError } = await supabase
                .from('goals')
                .select(`
                    id,
                    client_id,
                    patients!inner(clinic_id)
                `)
                .eq('id', parseInt(goalId))
                .eq('is_deleted', false)
                .single();
    
            if (goalError) {
                if (goalError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Goal not found'
                    });
                }
                
                console.error('Goal validation error:', goalError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating goal',
                    error: goalError.message
                });
            }
    
            // Verify the goal belongs to a patient in the user's clinic
            if (existingGoal.patients.clinic_id !== clinicId) {
                return res.status(403).json({
                    success: false,
                    message: 'Goal does not belong to your clinic'
                });
            }
    
            // Update the goal status to completed (2)
            const { data: updatedGoal, error: updateError } = await supabase
                .from('goals')
                .update({
                    goal_status: 2,
                    updated_by: userId,
                    updated_at: new Date().toISOString()
                })
                .eq('id', parseInt(goalId))
                .select('*')
                .single();
    
            if (updateError) {
                console.error('Goal update error:', updateError);
                return res.status(500).json({
                    success: false,
                    message: 'Error completing goal',
                    error: updateError.message
                });
            }
    
            return res.status(200).json({
                success: true,
                message: 'Goal completed successfully',
                data: updatedGoal
            });
    
        } catch (error) {
            console.error('Server error in completeGoal:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing complete goal request',
                error: error.message
            });
        }
    }

    async updateGoalSummary(req, res) {
        try {
            const { goalId } = req.params;
            const { summary } = req.body;
            const userId = req.user.id;
            const clinicId = req.user.clinic_id;
    
            // Validate goal ID
            if (!goalId || isNaN(parseInt(goalId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid goal ID is required'
                });
            }
    
            // Validate summary
            if (!summary || typeof summary !== 'string') {
                return res.status(400).json({
                    success: false,
                    message: 'Goal summary is required and must be a string'
                });
            }
    
            // Verify the goal exists and belongs to a patient in the user's clinic
            const { data: existingGoal, error: goalError } = await supabase
                .from('goals')
                .select(`
                    id,
                    client_id,
                    patients!inner(clinic_id)
                `)
                .eq('id', parseInt(goalId))
                .eq('is_deleted', false)
                .single();
    
            if (goalError) {
                if (goalError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Goal not found'
                    });
                }
                
                console.error('Goal validation error:', goalError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating goal',
                    error: goalError.message
                });
            }
    
            // Verify the goal belongs to a patient in the user's clinic
            if (existingGoal.patients.clinic_id !== clinicId) {
                return res.status(403).json({
                    success: false,
                    message: 'Goal does not belong to your clinic'
                });
            }
    
            // Update the goal summary
            const { data: updatedGoal, error: updateError } = await supabase
                .from('goals')
                .update({
                    summary: summary.trim(),
                    updated_by: userId,
                    updated_at: new Date().toISOString()
                })
                .eq('id', parseInt(goalId))
                .select('*')
                .single();
    
            if (updateError) {
                console.error('Goal update error:', updateError);
                return res.status(500).json({
                    success: false,
                    message: 'Error updating goal summary',
                    error: updateError.message
                });
            }
    
            return res.status(200).json({
                success: true,
                message: 'Goal summary updated successfully',
                data: updatedGoal
            });
    
        } catch (error) {
            console.error('Server error in updateGoalSummary:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing update goal summary request',
                error: error.message
            });
        }
    }


    async generateGoalSummary(req, res) {
        try {
            const { goalId } = req.params;
            const clinicId = req.user.clinic_id;

            // Validate goal ID
            if (!goalId || isNaN(parseInt(goalId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid goal ID is required'
                });
            }

            // If no OpenAI API key, return error
            if (!process.env.OPENAI_API_KEY) {
                return res.status(500).json({
                    success: false,
                    message: 'OpenAI API key not configured'
                });
            }

            // Fetch the goal data
            const { data: goal, error: goalError } = await supabase
                .from('goals')
                .select(`
                    id,
                    smart_goal,
                    description,
                    current_gas,
                    target_gas,
                    patients!inner(clinic_id)
                `)
                .eq('id', parseInt(goalId))
                .eq('is_deleted', false)
                .single();

            if (goalError) {
                if (goalError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Goal not found'
                    });
                }
                console.error('Goal fetch error:', goalError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching goal',
                    error: goalError.message
                });
            }

            // Verify the goal belongs to a patient in the user's clinic
            if (goal.patients.clinic_id !== clinicId) {
                return res.status(403).json({
                    success: false,
                    message: 'Goal does not belong to your clinic'
                });
            }

            // Fetch review history
            const { data: reviewHistory, error: reviewError } = await supabase
                .from('goal_review')
                .select(`
                    review_date,
                    actual_gas,
                    comments
                `)
                .eq('goal_id', parseInt(goalId))
                .order('review_date', { ascending: true });

            if (reviewError) {
                console.error('Review history fetch error:', reviewError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching review history',
                    error: reviewError.message
                });
            }

            // Format data for OpenAI prompt
            const promptData = {
                goal: goal.smart_goal,
                description: goal.description,
                reviewHistory: reviewHistory.map(review => ({
                    date: review.review_date,
                    targetGas: goal.target_gas,
                    baselineGas: goal.current_gas,
                    actualGas: review.actual_gas,
                    comments: review.comments || ''
                }))
            };

            // Initialize OpenAI client
            const openAI = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

            // Get prompts
            const { systemPrompt, userPrompt } = buildGoalSummaryPrompt(promptData);

            // Call OpenAI API
            const response = await openAI.chat.completions.create({
                model: 'gpt-4-1106-preview',
                messages: [
                    { role: 'system', content: systemPrompt },
                    { role: 'user', content: userPrompt }
                ],
                temperature: 0.7,
                max_tokens: 1000
            });

            const summary = response.choices[0]?.message?.content;

            if (!summary) {
                return res.status(500).json({
                    success: false,
                    message: 'Failed to generate summary'
                });
            }

            return res.status(200).json({
                success: true,
                data: {
                    goal_id: parseInt(goalId),
                    summary: summary
                }
            });

        } catch (error) {
            console.error('Server error in generateGoalSummary:', error);
            return res.status(500).json({
                success: false,
                message: 'Error generating goal summary',
                error: error.message
            });
        }
    }

    
    
    async getGoalScores(req, res) {
        try {
            const { clientId, departmentId } = req.params;
            const clinicId = req.user.clinic_id;
            const userDeptId = req.user.dept_id;

            // Validate client ID
            if (!clientId || isNaN(parseInt(clientId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid client ID is required'
                });
            }

            // Validate department ID
            if (!departmentId || isNaN(parseInt(departmentId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid department ID is required'
                });
            }

            // Optionally: verify client belongs to clinic (if needed for security)

            // Get combined scores from goal_scores table
            const { data: combinedScores, error: combinedError } = await supabase
                .from('goal_scores')
                .select('year, month, t_score')
                .eq('client_id', parseInt(clientId))
                .eq('department_id', userDeptId)
                .order('year', { ascending: true })
                .order('month', { ascending: true });

            if (combinedError) {
                console.error('Error fetching combined scores:', combinedError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching combined goal scores',
                    error: combinedError.message
                });
            }

            // Fetch baseline and target T scores
            const { data: baselineScoreData } = await supabase
                .from('goal_scores')
                .select('t_score')
                .eq('client_id', parseInt(clientId))
                .eq('department_id', userDeptId)
                .eq('score_type', 'baseline')
                .single();

            const { data: targetScoreData } = await supabase
                .from('goal_scores')
                .select('t_score')
                .eq('client_id', parseInt(clientId))
                .eq('department_id', userDeptId)
                .eq('score_type', 'target')
                .single();

            const baselineTScore = baselineScoreData?.t_score ? roundScore(baselineScoreData.t_score) : 30;
            const targetTScore = targetScoreData?.t_score ? roundScore(targetScoreData.t_score) : 70;

            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

            // Build series for each
            const months = (combinedScores || [])
                .filter(score => score.year !== 0 && score.month !== 0)
                .map(score => ({
                    month: `${monthNames[score.month - 1]} ${score.year}`,
                    year: score.year,
                    monthNum: score.month
                }));

            // Only return the combined score series
            const combinedGoal = {
                goal_id: 1,
                goal_title: 'Combined Score',
                line_type: 'solid',
                scores: (combinedScores || [])
                    .filter(score => score.year !== 0 && score.month !== 0)
                    .map(score => ({
                        month: `${monthNames[score.month - 1]} ${score.year}`,
                        score: roundScore(score.t_score)
                    }))
            };

            const baselineGoal = {
                goal_id: 2,
                goal_title: 'Baseline',
                line_type: 'dashed',
                scores: months.map(m => ({
                    month: m.month,
                    score: baselineTScore !== null ? roundScore(baselineTScore) : null
                }))
            };

            const targetGoal = {
                goal_id: 3,
                goal_title: 'Target',
                line_type: 'dashed',
                scores: months.map(m => ({
                    month: m.month,
                    score: targetTScore !== null ? roundScore(targetTScore) : null
                }))
            };

            


            return res.status(200).json({
                success: true,
                data: {
                    client_id: parseInt(clientId),
                    department_id: parseInt(departmentId),
                    goals_count: 1,
                    goals: [combinedGoal],
                    baseline_t_score: baselineTScore,
                    target_t_score: targetTScore
                }
            });

        } catch (error) {
            console.error('Server error in getGoalScores:', error);
            return res.status(500).json({
                success: false,
                message: 'Error fetching goal scores',
                error: error.message
            });
        }
    }

    async getGoalScoresByGoal(req, res) {
        try {
            const { goalId } = req.params;
            const clinicId = req.user.clinic_id;

            // Validate goal ID
            if (!goalId || isNaN(parseInt(goalId))) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid goal ID is required'
                });
            }

            // Optionally: verify goal belongs to a patient in the user's clinic
            const { data: goal, error: goalError } = await supabase
                .from('goals')
                .select('id, client_id, department_id, current_gas, target_gas, patients!inner(clinic_id)')
                .eq('id', parseInt(goalId))
                .eq('is_deleted', false)
                .single();

            if (goalError) {
                if (goalError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Goal not found'
                    });
                }
                return res.status(500).json({
                    success: false,
                    message: 'Error validating goal',
                    error: goalError.message
                });
            }

            if (goal.patients.clinic_id !== clinicId) {
                return res.status(403).json({
                    success: false,
                    message: 'Goal does not belong to your clinic'
                });
            }

            // Fetch monthly T scores for this goal
            const { data: monthlyScores, error: scoresError } = await supabase
                .from('goal_monthly_scores')
                .select('year, month, t_score')
                .eq('goal_id', parseInt(goalId))
                .order('year', { ascending: true })
                .order('month', { ascending: true });

            if (scoresError) {
                console.error('Error fetching monthly scores:', scoresError);
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching goal monthly scores',
                    error: scoresError.message
                });
            }

            const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
                'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

            const scores = (monthlyScores || [])
                .filter(score => score.year !== 0 && score.month !== 0)
                .map(score => ({
                    month: `${monthNames[score.month - 1]} ${score.year}`,
                    score: roundScore(score.t_score)
                }));

            // Calculate baseline and target T scores from the goal entry
            function gasToTScore(gas) {
                return 50 + 10 * gas;
            }
            const baselineTScore = goal.current_gas !== null && goal.current_gas !== undefined
                ? Math.round(gasToTScore(goal.current_gas) * 10) / 10
                : null;
            const targetTScore = goal.target_gas !== null && goal.target_gas !== undefined
                ? Math.round(gasToTScore(goal.target_gas) * 10) / 10
                : null;

            return res.status(200).json({
                success: true,
                data: {
                    goal_id: parseInt(goalId),
                    scores,
                    baseline_t_score: baselineTScore,
                    target_t_score: targetTScore,
                    //actual_t_score:100,
                }
            });

        } catch (error) {
            console.error('Server error in getGoalScoresByGoal:', error);
            return res.status(500).json({
                success: false,
                message: 'Error fetching goal scores by goal',
                error: error.message
            });
        }
    }

    async deleteGoal(req, res) {
        try {
            const { goalId } = req.params;
            const clinicId = req.user.clinic_id;

            console.log('deleteGoal called with goalId:', goalId, 'typeof:', typeof goalId);

            // Enhanced validation for goalId
            const parsedGoalId = parseInt(goalId);
            if (!goalId || Number.isNaN(parsedGoalId)) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid goal ID is required'
                });
            }
    
            // Verify the goal exists and belongs to a patient in the user's clinic
            const { data: existingGoal, error: goalError } = await supabase
                .from('goals')
                .select(`
                    id,
                    client_id,
                    department_id,
                    patients!inner(clinic_id)
                `)
                .eq('id', parsedGoalId)  // Use the validated parsedGoalId
                .single();
    
            if (goalError) {
                if (goalError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Goal not found'
                    });
                }
                
                console.error('Goal validation error:', goalError);
                return res.status(500).json({
                    success: false,
                    message: 'Error validating goal',
                    error: goalError.message
                });
            }
    
            // Verify the goal belongs to a patient in the user's clinic
            if (existingGoal.patients.clinic_id !== clinicId) {
                return res.status(403).json({
                    success: false,
                    message: 'Goal does not belong to your clinic'
                });
            }
    
            // Delete the goal
            const { error: deleteError } = await supabase
                .from('goals')
                .delete()
                .eq('id', parsedGoalId);  // Use the validated parsedGoalId

            if (deleteError) {
                console.error('Goal deletion error:', deleteError);
                let message = 'Error deleting goal';

                if (
                    typeof deleteError.message === 'string' &&
                    deleteError.message.includes('session_goals_goal_id_fkey')
                ) {
                    message = 'You cannot delete a goal linked to sessions';
                }
                return res.status(500).json({
                    success: false,
                    message,
                    error: deleteError.message
                });
            }

            // Recalculate combined scores after deletion
            // Recalculate both static and actual combined scores
            await Promise.all([
                this.calculateAndUpsertCombinedStaticScores(
                    existingGoal.client_id,
                    existingGoal.department_id
                ),
                this.calculateAndUpsertActualCombinedScore(
                    existingGoal.client_id,
                    existingGoal.department_id,
                    new Date().toISOString()
                )
            ]);

            return res.status(200).json({
                success: true,
                message: 'Goal deleted successfully'
            });

        } catch (error) {
            console.error('Server error in deleteGoal:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing delete goal request',
                error: error.message
            });
        }
    }





    /* helper - score calc*/

    

    async calculateAndUpsertScores(goalId, clientId, departmentId, reviewDate) {
        // Extract year & month from the review_date
        const reviewDateObj = new Date(reviewDate);
        const month = reviewDateObj.getMonth() + 1; // 1-12
        const year = reviewDateObj.getFullYear();

        // Calculate the last day of the month
        const lastDay = new Date(year, month, 0).getDate();

        // Step 1: Calculate & upsert monthly T-score
        const { data: allReviews, error: allReviewErr } = await supabase
            .from('goal_review')
            .select('actual_gas')
            .eq('goal_id', goalId)
            .gte('review_date', `${year}-${month.toString().padStart(2, '0')}-01`)
            .lte('review_date', `${year}-${month.toString().padStart(2, '0')}-${lastDay}`);

        if (allReviewErr) {
            console.error('Error fetching monthly reviews:', allReviewErr);
            return;
        }

        if (allReviews.length > 0) {
            let weightedSum = 0;
            let sumOfSquaredWeights = 0;
            let sumOfWeights = 0;

            for (const r of allReviews) {
                const weight = 1;
                weightedSum += weight * r.actual_gas;
                sumOfSquaredWeights += weight * weight;
                sumOfWeights += weight;
            }

            const denominator = Math.sqrt(
                0.7 * sumOfSquaredWeights + 0.3 * (sumOfWeights * sumOfWeights)
            );

            const t_score = 50 + (10 * weightedSum) / (denominator || 1);

            // Upsert goal monthly score
            const { error: upsertErr } = await supabase
                .from('goal_monthly_scores')
                .upsert(
                    {
                        goal_id: parseInt(goalId),
                        client_id: clientId,
                        year,
                        month,
                        t_score,
                        updated_at: new Date().toISOString(),
                    },
                    { onConflict: 'goal_id,year,month' }
                );

            if (upsertErr) {
                console.error('Monthly score upsert error:', upsertErr);
                return;
            }

            // Step 2: Calculate & upsert department T-score
            const { data: goalScores, error: goalScoresErr } = await supabase
                .from("goal_monthly_scores")
                .select("t_score, goals(calculated_weight)")
                .eq("client_id", clientId)
                .eq("year", year)
                .eq("month", month);

            if (!goalScoresErr && goalScores.length > 0) {
                let weightedSum = 0;
                let sumOfSquaredWeights = 0;
                let sumOfWeights = 0;

                for (const g of goalScores) {
                    const weight = g.goals?.calculated_weight || 1;
                    weightedSum += weight * ((g.t_score - 50) / 10);
                    sumOfSquaredWeights += weight * weight;
                    sumOfWeights += weight;
                }

                const denominator = Math.sqrt(0.7 * sumOfSquaredWeights + 0.3 * (sumOfWeights * sumOfWeights));
                const combinedTScore = 50 + (10 * weightedSum) / (denominator || 1);

                await supabase.from("goal_scores").upsert(
                    {
                        client_id: clientId,
                        department_id: departmentId,
                        year,
                        month,
                        t_score: combinedTScore,
                        score_type:'actual',
                        updated_at: new Date().toISOString(),
                    },
                    { onConflict: 'client_id,department_id,year,month,score_type' }
                );
            }
        } else {
            const { error: deleteError } = await supabase
                .from('goal_monthly_scores')
                .delete()
                .eq('goal_id', goalId)
                .eq('year', year)
                .eq('month', month);

            if (deleteError) {
                console.error('Error deleting goal_monthly_scores row:', deleteError);
            }

            // Check if there are any goal_monthly_scores left for this client/department/month
            const { data: remainingScores, error: remainingError } = await supabase
                .from('goal_monthly_scores')
                .select('id')
                .eq('client_id', clientId)
                .eq('year', year)
                .eq('month', month);

             if (!remainingError && (!remainingScores || remainingScores.length === 0)) {
                // No more monthly scores for this client/department/month, delete combined score
                const { error: deleteCombinedError } = await supabase
                    .from('goal_scores')
                    .delete()
                    .eq('client_id', clientId)
                    .eq('department_id', departmentId)
                    .eq('year', year)
                    .eq('month', month)
                    .eq('score_type', 'actual');

                if (deleteCombinedError) {
                    console.error('Error deleting goal_scores row:', deleteCombinedError);
                }
            }
            

        }
    }

    async calculateAndUpsertActualCombinedScore(clientId, departmentId, reviewDate) {
        try {
            console.log("==============Calculating actual combined score for client:", clientId, "department:", departmentId);

            // Step 1: Get all active goals for this client/department
            const { data: goals, error: goalsError } = await supabase
                .from('goals')
                .select('id')
                .eq('client_id', clientId)
                .eq('department_id', departmentId)
                .in('goal_status', [1, 2]); // Only ongoing goals

            if (goalsError) throw goalsError;

            // If no goals exist at all, delete the actual score row
            if (!goals || goals.length === 0) {
                const { error: deleteError } = await supabase
                    .from('goal_scores')
                    .delete()
                    .eq('client_id', clientId)
                    .eq('department_id', departmentId)
                    .eq('score_type', 'actual');

                if (deleteError) {
                    console.error('Error deleting actual score:', deleteError);
                }
                console.log('No goals found - deleted actual score row');
                return;
            }

            // Filter out invalid goal IDs
            const validGoalIds = goals
                .map(g => g.id)
                .filter(id => typeof id === 'number' && Number.isInteger(id) && !isNaN(id));

            if (validGoalIds.length === 0) {
                console.log("No valid goal IDs found for monthly score lookup.");
                return null;
            }

            console.log(">>>>>>>>>>>>>>> validGoalIds.length:", validGoalIds.length);

            let reviewDateObj = reviewDate ? new Date(reviewDate) : new Date();
            if (isNaN(reviewDateObj.getTime())) {
                console.warn("calculateAndUpsertActualCombinedScore: invalid reviewDate provided, defaulting to current date", reviewDate);
                reviewDateObj = new Date();
            }
            const year = reviewDateObj.getFullYear();
            const month = reviewDateObj.getMonth() + 1;

            // Step 2: Fetch monthly T-scores for these goals
            const { data: monthlyScores, error: monthlyError } = await supabase
                .from('goal_monthly_scores')
                .select('goal_id, t_score')
                .in('goal_id', validGoalIds)
                .eq('client_id', clientId)
                .eq('year', year)
                .eq('month', month);

            if (monthlyError) throw monthlyError;

            if (!monthlyScores || monthlyScores.length === 0) {
                console.log("No monthly scores found for these goals.");
                return null;
            }

            console.log(">>>>>>>>>>>>>>> monthlyScores.length:", monthlyScores.length);

            // Step 3: Combine weighted T-scores
            let totalWeightedScore = 0;
            let totalWeight = 0;

            for (const goal of goals) {
                // fetch weight from goals table
                const { data: goalData, error: goalError } = await supabase
                    .from('goals')
                    .select('calculated_weight')
                    .eq('id', goal.id)
                    .single();

                if (goalError) throw goalError;
                if (!goalData) continue;

                const weight = goalData.calculated_weight || 1;

                // find score for this goal
                const scoreRow = monthlyScores.find(s => s.goal_id === goal.id);
                if (!scoreRow) continue;

                totalWeightedScore += scoreRow.t_score * weight;
                totalWeight += weight;
            }

            const combinedScore = totalWeight > 0 ? totalWeightedScore / totalWeight : null;

            console.log("Combined T-score:", combinedScore);

            // Step 4: Upsert into goal_scores as the source of combined department monthly actual T-score
            const { error: upsertError } = await supabase
                .from('goal_scores')
                .upsert({
                    client_id: clientId,
                    department_id: departmentId,
                    year,
                    month,
                    t_score: combinedScore,
                    score_type: 'actual',
                    updated_at: new Date().toISOString()
                }, {
                    onConflict: 'client_id,department_id,year,month,score_type'
                });

            if (upsertError) throw upsertError;

            console.log("Combined score saved successfully.");
            return combinedScore;

        } catch (err) {
            console.error("Error calculating combined score:", err && (err.message || err.code || err));
            throw err;
        }
    }

    async calculateAndUpsertCombinedStaticScores(clientId, departmentId) {

        console.log("Calculating combined static T scores for client:", clientId, "department:", departmentId);
        // Fetch all goals for this client and department
        const { data: goals, error } = await supabase
            .from('goals')
            .select('current_gas, target_gas, calculated_weight')
            .eq('client_id', clientId)
            .eq('department_id', departmentId)
            .in('goal_status', [1, 2]);

        if (error) {
            console.error('Error fetching goals for static T scores:', error);
            return;
        }

        // Helper to combine T scores
        function combineT(gasField) {
            let weightedSum = 0;
            let sumOfSquaredWeights = 0;
            let sumOfWeights = 0;
            for (const g of goals) {
                if (g[gasField] === null || g[gasField] === undefined) continue;
                const weight = g.calculated_weight || 1;
                weightedSum += weight * ((gasToTScore(g[gasField]) - 50) / 10);
                sumOfSquaredWeights += weight * weight;
                sumOfWeights += weight;
            }
            if (sumOfWeights === 0) return null;
            const denominator = Math.sqrt(0.7 * sumOfSquaredWeights + 0.3 * (sumOfWeights * sumOfWeights));
            return 50 + (10 * weightedSum) / (denominator || 1);
        }


        console.log('Goals for baseline calculation:', goals);
        console.log('current_gas values:', goals.map(g => g.current_gas));

        const baselineT = combineT('current_gas');
        const targetT = combineT('target_gas');

        console.log(`Calculated Baseline T: ${baselineT}, Target T: ${targetT}`);

        // Upsert into goal_scores with score_type
        if (baselineT !== null) {
            const { error: baselineUpsertError } = await supabase.from('goal_scores').upsert({
                client_id: clientId,
                department_id: departmentId,
                year: 0,
                month: 0,
                t_score: baselineT,
                score_type: 'baseline',
                updated_at: new Date().toISOString(),
            }, { onConflict: 'client_id,department_id,year,month,score_type' });
            if (baselineUpsertError) {
                console.error('Baseline upsert error:', baselineUpsertError);
            }
        } else {
            console.log('No valid baseline T score to upsert');
        }
        if (targetT !== null) {
            await supabase.from('goal_scores').upsert({
                client_id: clientId,
                department_id: departmentId,
                year: 0, // Use 0 for static scores
                month: 0, // Use 0 for static scores
                t_score: targetT,
                score_type: 'target',
                updated_at: new Date().toISOString(),
            }, { onConflict: 'client_id,department_id,year,month,score_type' });
        }
    }

    async deleteSuggestedGoal(req, res) {
        try {
            const { goalId } = req.params;
            const clinicId = req.user.clinic_id;

            // Validate goalId
            const cleanGoalId = typeof goalId === 'string'
            ? goalId.startsWith('ai-')
                ? goalId.replace(/^ai-/, '')
                : goalId.startsWith('matched-')
                    ? goalId.replace(/^matched-/, '')
                    : goalId
            : goalId;

            const parsedGoalId = parseInt(cleanGoalId);
            if (!goalId || Number.isNaN(parsedGoalId)) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid suggested goal ID is required'
                });
            }

            // Fetch the suggested goal to verify existence and permissions
            const { data: suggestedGoal, error: fetchError } = await supabase
                .from('suggested_goals')
                .select(`
                    id,
                    client_id,
                    clients:patients!inner(clinic_id)
                `)
                .eq('id', parsedGoalId)
                .single();

            if (fetchError) {
                if (fetchError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Suggested goal not found'
                    });
                }
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching suggested goal',
                    error: fetchError.message
                });
            }

            // If client_id is present, check clinic ownership
            if (suggestedGoal.client_id && suggestedGoal.clients && suggestedGoal.clients.clinic_id !== clinicId) {
                return res.status(403).json({
                    success: false,
                    message: 'Suggested goal does not belong to your clinic'
                });
            }

            // Delete the suggested goal
            const { error: deleteError } = await supabase
                .from('suggested_goals')
                .delete()
                .eq('id', parsedGoalId);

            if (deleteError) {
                return res.status(500).json({
                    success: false,
                    message: 'Error deleting suggested goal',
                    error: deleteError.message
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Suggested goal deleted successfully'
            });

        } catch (error) {
            console.error('Server error in deleteSuggestedGoal:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing delete suggested goal request',
                error: error.message
            });
        }
    }

    async deleteAssessmentGoal(req, res) {
        try {
            const { goalId } = req.params;
            const clinicId = req.user.clinic_id;

            // Validate goalId
            const cleanGoalId = typeof goalId === 'string' && goalId.startsWith('assessment-') ? goalId.replace(/^assessment-/, '') : goalId;
            const parsedGoalId = parseInt(cleanGoalId);
            if (!goalId || Number.isNaN(parsedGoalId)) {
                return res.status(400).json({
                    success: false,
                    message: 'Valid assessment goal ID is required'
                });
            }

            // Fetch the assessment goal to verify existence and permissions
            const { data: assessmentGoal, error: fetchError } = await supabase
                .from('assessment_goals')
                .select(`
                    id,
                    client_id,
                    patients:patients!inner(clinic_id)
                `)
                .eq('id', parsedGoalId)
                .single();

            if (fetchError) {
                if (fetchError.code === 'PGRST116') {
                    return res.status(404).json({
                        success: false,
                        message: 'Assessment goal not found'
                    });
                }
                return res.status(500).json({
                    success: false,
                    message: 'Error fetching assessment goal',
                    error: fetchError.message
                });
            }

            // Check clinic ownership
            if (assessmentGoal.client_id && assessmentGoal.patients && assessmentGoal.patients.clinic_id !== clinicId) {
                return res.status(403).json({
                    success: false,
                    message: 'Assessment goal does not belong to your clinic'
                });
            }

            // Delete the assessment goal
            const { error: deleteError } = await supabase
                .from('assessment_goals')
                .delete()
                .eq('id', parsedGoalId);

            if (deleteError) {
                return res.status(500).json({
                    success: false,
                    message: 'Error deleting assessment goal',
                    error: deleteError.message
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Assessment goal deleted successfully'
            });

        } catch (error) {
            console.error('Server error in deleteAssessmentGoal:', error);
            return res.status(500).json({
                success: false,
                message: 'Error processing delete assessment goal request',
                error: error.message
            });
        }
    }
    


}

// Export the class itself, not an instance
module.exports = GoalController;
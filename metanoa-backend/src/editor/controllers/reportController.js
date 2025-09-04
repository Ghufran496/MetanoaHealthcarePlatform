const { supabase } = require('../../supabaseClient');
const OpenAI = require('openai');
const { buildAssessmentReportPrompt, validateReportGeneration, testCases } = require('../prompts/assessmentReport');

// Initialize OpenAI client
const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY
});

class ReportController {

    async generateReport(req, res) {
        try {
            const { formData } = req.body;

            // Validate required fields
            if (!formData || !Array.isArray(formData)) {
                return res.status(400).json({
                    success: false,
                    message: 'Form data is required and must be an array of question-response pairs'
                });
            }

            // Remove empty array validation - let the AI handle insufficient data gracefully
            // The improved prompt will return appropriate "Insufficient Data" messages

            // Validate OpenAI API key
            if (!process.env.OPENAI_API_KEY) {
                return res.status(500).json({
                    success: false,
                    message: 'OpenAI API key not configured'
                });
            }

            console.log('[ReportGeneration] Received form data:', formData);

            // Build the assessment report prompt using the imported function
            const { systemPrompt, userPrompt } = buildAssessmentReportPrompt(formData);

            console.log('[ReportGeneration] System prompt:', systemPrompt);
            console.log('[ReportGeneration] User prompt:', userPrompt);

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
            console.log('[ReportGeneration] Raw LLM response:', llmResponse);

            // Validate the generated report
            const isValid = validateReportGeneration(llmResponse, "Should generate a complete assessment report");
            if (!isValid) {
                console.warn('[ReportGeneration] Generated report failed validation');
            }

            // Return the response
            res.status(200).json({
                success: true,
                message: 'Assessment report generated successfully',
                data: {
                    report: llmResponse,
                    validated: isValid
                }
            });

        } catch (error) {
            console.error('Error in generateReport:', error);
            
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

}

module.exports = ReportController;
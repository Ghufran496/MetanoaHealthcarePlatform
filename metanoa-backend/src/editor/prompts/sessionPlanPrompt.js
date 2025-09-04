// Prompt builder for generating a single therapy session plan using OpenAI.
// It expects goals and returns a detailed session plan in markdown format.

function buildSessionPlanPrompt(goalPlan) {
  const systemPrompt = `You are a seasoned pediatric Speech-Language Pathologist (SLP) with extensive experience in creating detailed, evidence-based therapy session plans.`;

  const userPrompt = `Based on the following goals, create a detailed therapy session plan:\n\n` +
    `GOALS:\n${goalPlan}\n\n` +
    `Create a comprehensive 30-minute therapy session plan that addresses these goals. ` +
    `Format your response strictly as clean HTML without any markdown formatting, code blocks, or extra characters. ` +
    `Do not include backticks, language identifiers, or any wrapper formatting. ` +
    `Return only the HTML content with the following structure:\n\n` +
    `<h3>Session Plan</h3>\n` +
    `<p><strong>Duration:</strong> 30 minutes</p>\n\n` +
    `<h3>Objectives</h3>\n` +
    `<ul>\n` +
    `<li>[List 2-3 specific, measurable objectives for this session]</li>\n` +
    `</ul>\n\n` +
    `<h3>Warm-Up (5 minutes)</h3>\n` +
    `<ul>\n` +
    `<li>[Describe opening activities to engage the child and prepare for therapy]</li>\n` +
    `</ul>\n\n` +
    `<h3>Main Activities (20 minutes)</h3>\n` +
    `<ul>\n` +
    `<li>[Provide detailed, evidence-based activities that directly target the goals. Include specific instructions, prompts, and techniques]</li>\n` +
    `</ul>\n\n` +
    `<h3>Wrap-Up (5 minutes)</h3>\n` +
    `<ul>\n` +
    `<li>[Describe closing activities, review, and transition preparation]</li>\n` +
    `</ul>\n\n` +
    `<h3>Materials Needed</h3>\n` +
    `<ul>\n` +
    `<li>[List all materials, toys, tools, or resources required]</li>\n` +
    `</ul>\n\n` +
    `<h3>Data Collection</h3>\n` +
    `<ul>\n` +
    `<li>[Specify what data to collect and how to measure progress]</li>\n` +
    `</ul>\n\n` +
    `<h3>Parent/Caregiver Involvement</h3>\n` +
    `<ul>\n` +
    `<li>[Describe how to involve family members and suggestions for home practice]</li>\n` +
    `</ul>\n\n` +
    `<h3>Notes</h3>\n` +
    `<ul>\n` +
    `<li>[Any additional considerations, modifications, or follow-up recommendations]</li>\n` +
    `</ul>\n\n` +
    `Ensure all activities are age-appropriate, evidence-based, and directly target the specified goals. ` +
    `Be specific and practical in your recommendations. Use only HTML tags as specified above. ` +
    `Return the HTML directly without any formatting wrapper or code block syntax.`;

  return { systemPrompt, userPrompt };
}

module.exports = {
  buildSessionPlanPrompt
};
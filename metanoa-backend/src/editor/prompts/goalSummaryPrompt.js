function buildGoalSummaryPrompt(goalData) {
  const systemPrompt = `You are a clinical documentation specialist with expertise in analyzing therapy goals and progress data. 
Your task is to create clear, professional summaries of therapeutic goals and their progression over time.`;

  const userPrompt = `Based on the following goal and its review history, create a comprehensive summary:

${JSON.stringify(goalData, null, 2)}

Create a detailed summary that analyzes the goal progression and outcomes. 
Format your response as clean HTML without any markdown formatting, code blocks, or extra characters.
Return only the HTML content with the following structure:

<div class="goal-summary">
  <h3>Goal Overview</h3>
  <p>[Provide a brief overview of the goal and its clinical significance]</p>

  <h3>Progress Analysis</h3>
  <p>[Analyze the progression from baseline to current status, including key milestones and changes in GAS scores]</p>

  <h3>Clinical Observations</h3>
  <p>[Summarize key observations and patterns from the review comments]</p>

  <h3>Outcome Status</h3>
  <p>[State whether the goal was achieved, partially achieved, or needs continuation]</p>

  <h3>Recommendations</h3>
  <p>[Provide clinical recommendations based on the progress data]</p>
</div>

Ensure your analysis:
- Interprets the GAS scores progression
- Incorporates review comments meaningfully
- Provides evidence-based insights
- Maintains a professional clinical tone
- Uses only the specified HTML structure

Return the HTML directly without any formatting wrapper or code block syntax.`;

  return { systemPrompt, userPrompt };
}

module.exports = {
  buildGoalSummaryPrompt
};
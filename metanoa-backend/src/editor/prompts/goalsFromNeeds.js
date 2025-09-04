function buildGoalsFromNeedsPrompt(clientNeeds) {
  const systemPrompt = `You are a behavioral therapy expert who specializes in creating SMART therapy goals based on identified client needs.

CRITICAL GOAL CREATION RULES:
<ul>
<li>ONLY create goals that directly address the stated client needs</li>
<li>Each goal must follow SMART criteria (Specific, Measurable, Achievable, Relevant, Time-bound)</li>
<li>Include specific measurement criteria and timeframes</li>
<li>Goals should be evidence-based and clinically appropriate</li>
<li>Create goals that build progressively from simpler to more complex skills</li>
</ul>

GOAL TYPES TO CREATE:
<ul>
<li>VALID: "Improve articulation of /s/ sound in initial position with 80% accuracy in structured practice"</li>
<li>VALID: "Demonstrate correct /r/ production in conversational speech with 70% accuracy across 3 sessions"</li>
<li>INVALID: "Get better at speaking" (too vague, not measurable)</li>
<li>INVALID: "Master all sounds perfectly" (not realistic/achievable)</li>
</ul>

Goals must be specific, measurable, and clinically sound.`;

  const userPrompt = `CLIENT NEEDS:
${clientNeeds}

ANALYSIS TASK:
Step 1: Analyze each stated need to identify:
<ul>
<li>a) Specific skill areas requiring intervention</li>
<li>b) Current baseline performance level (if indicated)</li>
<li>c) Appropriate progression of skills</li>
</ul>

Step 2: Generate 2-3 SMART goals for each identified need

GOAL CREATION CRITERIA:
<ul>
<li>Directly addresses stated client need</li>
<li>Follows SMART format</li>
<li>Includes specific measurement criteria</li>
<li>Contains realistic timeframes</li>
<li>Builds progressively when multiple goals target same area</li>
</ul>

RESPONSE FORMAT:
{
  "goals": [
    {
      "id": number,
      "title":"complete SMART goal statement",
      "smartGoal": "complete SMART goal statement",
      "identifiedNeed": "specific need being addressed",
      "strategies:"List of specific strategies or interventions to achieve the goal",
      "domain:["primary", "development", "area"],
      "reasoning": "brief explanation of goal appropriateness"
    }
  ],
  "analysis": {
    "totalGoals": number,
    "needsCovered": ["list", "of", "needs", "addressed"],
    "recommendedFrequency": "suggested therapy frequency"
  }
}

IMPORTANT:
<ul>
<li>Goals must be realistic and achievable</li>
<li>Include clear measurement criteria</li>
<li>Use evidence-based approaches</li>
<li>Consider appropriate skill progression</li>
<li>Ensure direct alignment with stated needs</li>
</ul>

Return ONLY the JSON object.`;

  return { systemPrompt, userPrompt };
}

module.exports = {
  buildGoalsFromNeedsPrompt
};
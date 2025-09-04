// Improved prompt builder for LLM goal matching
// Fixes force-fitting problem and adds better filtering logic

function buildGoalMatchingPrompt(
  assessmentInput,
  framework,
  filteredGoals
) {
  
  const systemPrompt = `You are a behavioral therapy expert who specializes in matching clinical assessments to appropriate therapy goals.

CRITICAL MATCHING RULES:
<ul>
<li>ONLY match goals when there is a genuine clinical need or deficit described in the assessment</li>
<li>DO NOT match goals to positive statements, strengths, or typical desires (e.g., "wants to see movies", "enjoys playing")</li>
<li>DO NOT force-fit goals when the assessment describes appropriate, age-typical behaviors</li>
<li>A goal is ONLY relevant if the assessment indicates a skill deficit, behavioral challenge, or area needing therapeutic intervention</li>
<li>When in doubt, it's better to return NO matches than to suggest inappropriate goals</li>
</ul>

ASSESSMENT TYPES TO HANDLE:
<ul>
<li>MATCH: "Child struggles with peer interaction" → Social goals appropriate</li>
<li>MATCH: "Limited vocabulary, difficulty expressing needs" → Communication goals appropriate</li>
<li>DO NOT MATCH: "Child wants to see movies with friends" → This describes typical desires, not deficits</li>
<li>DO NOT MATCH: "Student enjoys playing games" → This describes strengths/preferences</li>
<li>MATCH: "Child cannot initiate conversation with peers" → Social communication goals appropriate</li>
</ul>

Return matches ONLY when therapeutic intervention is clinically justified.`;

  const userPrompt = `ASSESSMENT INPUT: "${assessmentInput}"
FRAMEWORK FILTER: ${framework}

AVAILABLE GOALS DATABASE:
${filteredGoals
    .map(
      (goal) =>
        `ID: ${goal.id}
Assessed Need: ${goal.assessedNeed}
SMART Goal: ${goal.smartGoal}
Domain: ${goal.domain}
Framework: ${goal.framework?.join(", ") || "N/A"}
Strategies: ${goal.strategies || "N/A"}
---`
    )
    .join("\n")}

ANALYSIS TASK:
Step 1: Determine if the assessment input describes:
<ul>
<li>a) A clinical deficit, skill gap, or behavioral challenge requiring intervention (PROCEED TO MATCHING)</li>
<li>b) A strength, typical desire, or age-appropriate behavior (RETURN NO MATCHES)</li>
</ul>

Step 2: If clinical need identified, match ONLY goals that directly address the specific deficit described

MATCHING CRITERIA (ALL must be met for a valid match):
<ul>
<li>Assessment describes a genuine skill deficit or behavioral challenge</li>
<li>Goal directly addresses the identified need</li>
<li>Therapeutic intervention is clinically appropriate</li>
<li>Relevance score must be 6+ to include in results</li>
</ul>

RESPONSE FORMAT:
{
  "clinical_assessment": "brief analysis of whether input describes deficits vs. strengths/typical behaviors",
  "matches": [
    {
      "goal_id": number,
      "relevance_score": number (6-10 only, where 6=somewhat relevant, 10=perfect match),
      "confidence": number (0.0-1.0),
      "reasoning": "specific explanation of how the goal addresses the identified deficit",
      "key_matched_concepts": ["specific", "deficit", "indicators"]
    }
  ],
  "suggested": [
    {
      "smartGoal": "AI-generated goal if no database matches but clinical need exists",
      "reasoning": "clinical justification for this goal",
      "note": "AI Suggested (not in database)"
    }
  ],
  "no_match_reason": "explanation if no matches found (e.g., 'Input describes typical desires/strengths, not clinical deficits')"
}

IMPORTANT:
<ul>
<li>If assessment describes strengths or typical behaviors, return empty matches array and explain in no_match_reason</li>
<li>Only suggest AI goals if there's a genuine clinical need not covered by database</li>
<li>Minimum relevance_score of 6 to be included</li>
<li>Be conservative - it's better to miss a potential match than to force-fit inappropriate goals</li>
</ul>

Return ONLY the JSON object.`;

  return { systemPrompt, userPrompt };
}

// Example usage and test cases
const testCases = [
  {
    input: "Student wants to see a movie and go out with friends",
    expectedBehavior: "Should return NO matches - describes typical social desires, not deficits"
  },
  {
    input: "Child struggles to initiate conversations with peers and often plays alone",
    expectedBehavior: "Should match social communication goals - describes genuine deficit"
  },
  {
    input: "Student enjoys reading and is very good at math",
    expectedBehavior: "Should return NO matches - describes strengths"
  },
  {
    input: "Child has meltdowns during transitions and refuses to change activities",
    expectedBehavior: "Should match regulation/transition goals - describes behavioral challenges"
  },
  {
    input: "Student likes to draw and is creative",
    expectedBehavior: "Should return NO matches - describes interests/strengths"
  }
];

// Validation function to test prompt effectiveness
function validatePromptResponse(response, expectedBehavior) {
  const hasMatches = response.matches && response.matches.length > 0;
  const shouldHaveMatches = expectedBehavior.includes("Should match");
  
  if (shouldHaveMatches && !hasMatches) {
    console.warn("Expected matches but got none");
    return false;
  }
  
  if (!shouldHaveMatches && hasMatches) {
    console.warn("Expected no matches but got some - possible force-fitting");
    return false;
  }
  
  return true;
}

module.exports = {
  buildGoalMatchingPrompt,
  validatePromptResponse,
  testCases
};
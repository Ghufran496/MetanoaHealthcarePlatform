// Prompt builder for generating assessment reports using OpenAI
// Takes form data and returns a detailed assessment report in HTML format

function buildAssessmentReportPrompt(formData) {
  // Enhanced system role establishes the assistant's expertise across multiple therapeutic domains
  const systemPrompt = "You are a senior clinical assessment specialist with expertise in interpreting and analyzing therapeutic assessment tools across multiple disciplines (speech, OT, PT, psychology, etc.). You excel at transforming raw assessment data into comprehensive, evidence-based clinical reports that meet professional standards. You are trained to recognize and interpret various assessment tools including but not limited to: Speech (CELF, PLS, GFTA, OWLS, etc.), OT (BOT, SFA, COPM, etc.), PT (PDMS, AIMS, etc.), Developmental (Bayley, Mullen, etc.), and Behavioral (ADOS, CARS, etc.). CRITICAL: You must ONLY generate reports when you have sufficient, valid assessment data. If data is insufficient, incomplete, or appears to be test/placeholder data, you MUST return an error message instead of generating a report. Never fabricate, assume, or hallucinate information that is not explicitly provided in the assessment data.";

  // Enhanced user prompt with data validation, fallback behavior, and improved instructions
  const userPrompt = `IMPORTANT: Before proceeding with report generation, you MUST first evaluate the provided assessment data:

1. Check if you have enough meaningful responses to generate a valid report
2. Verify that responses contain actual assessment data (not "test", "N/A", "placeholder", etc.)
3. Ensure you have responses for critical fields like child information, assessment results, or observations
4. Confirm that responses are substantial enough to support clinical conclusions

DATA VALIDATION REQUIREMENTS:
- Minimum 5-8 completed fields required
- Responses must contain meaningful content (not empty, "test", "N/A", etc.)
- Critical fields like child information, assessment results, or observations must be completed
- All responses must appear to be genuine assessment data
- Reject responses containing: "test", "N/A", "placeholder", "example", "sample"
- Reject responses that are too short (<3 characters) or too long (>500 characters)
- Reject responses that are repeated across multiple fields
- Reject responses that don't match expected field types (e.g., age should be numeric)
- Reject responses that appear to be copied/pasted generic text

FALLBACK BEHAVIOR:
- If data is completely empty: Return insufficient data error
- If data contains only test/placeholder text: Return insufficient data error  
- If data is partially complete but missing critical fields: Return insufficient data error with specific missing requirements
- If data appears valid but incomplete: Generate partial report with clear limitations noted
- Only generate full report if you have comprehensive, valid assessment data

If the data is insufficient or appears to be test data, respond with:
<h1>Insufficient Data for Report Generation</h1>
<p>Unable to generate a meaningful assessment report due to insufficient or invalid data. Please ensure all required assessment fields are completed with valid responses before attempting to generate a report.</p>
<p>Required: At least 5-8 completed fields with meaningful content.</p>

Only proceed with report generation if you have sufficient, valid assessment data.

IMPORTANT: Only proceed if you have sufficient, valid assessment data. If data is insufficient, return the error message above.

Using the provided assessment data below, craft a comprehensive assessment report in **HTML** format for clarity. Follow the template exactly, using proper HTML syntax. IMPORTANT: Only fill in sections where you have sufficient data. If data is missing for a section, explicitly state this limitation. Use <h1> for the main title, <h3> for section headings, <p> for paragraphs, and <ul><li> for bullet lists. Bold important field labels using <strong> tags. Do NOT include code fences, markdown syntax, or any extra wrapper formatting.

CONDITIONAL REPORT SECTIONS:
- Only include sections where you have sufficient data
- If certain areas lack data, explicitly state "Insufficient data for [section name]"
- Use phrases like "Based on available data..." and "Limited information suggests..."
- Avoid definitive statements when data is incomplete
- If data is insufficient for a section, state "Unable to assess [area] due to insufficient data"

--- TEMPLATE START ---
<h1>[Test Name] Report</h1>

<h3>Test Overview</h3>
<ul>
<li><strong>Test Name:</strong> [e.g., Bayley Scales of Infant and Toddler Development-III]</li>
<li><strong>Purpose:</strong> [Brief description of what the test measures, e.g., cognitive, language, and motor development]</li>
<li><strong>Administration Details:</strong> [e.g., setting, duration, child's cooperation level]</li>
</ul>

<h3>Results</h3>
<ul>
<li><strong>Raw Scores/Subtest Scores:</strong> [List specific scores or percentiles for each domain/subtest, e.g., Cognitive Composite: 85, Language Composite: 70]</li>
<li><strong>Standardized Scores:</strong> [e.g., standard scores, T-scores, or developmental quotients, with interpretation, e.g., "Below average range"]</li>
<li><strong>Qualitative Observations:</strong> [Behavioral observations, e.g., "Child showed difficulty sustaining attention during fine motor tasks"]</li>
</ul>

<h3>Strengths</h3>
<ul>
<li>[List specific strengths identified as bullet points]</li>
</ul>

<h3>Areas of Concern</h3>
<ul>
<li>[List specific deficits or delays as bullet points]</li>
</ul>

<h3>Needs</h3>
<ul class="needs-list">
<li>[Identify gaps between current abilities and desired developmental outcomes as bullet points. These represent areas where therapeutic intervention or support is needed to bridge the gap between present performance and age-appropriate expectations]</li>
</ul>

<h3>Clinical Impressions</h3>
<p>[Summary of findings in context]</p>
<p>[Any diagnostic considerations]</p>

<h3>Recommendations</h3>
<ul>
<li>[General recommendations as bullet points]</li>
<li>[Avoid specific goals here; focus on next steps for evaluation or broad intervention areas]</li>
</ul>

<h3>Report Confidence Assessment</h3>
<p><strong>Data Completeness:</strong> [X]% - [High/Medium/Low] confidence in report accuracy</p>
<p><strong>Limitations:</strong> [List any limitations based on available data]</p>
<p><strong>Recommendations for Follow-up:</strong> [Suggest additional assessments if data gaps exist]</p>
--- TEMPLATE END ---

Form data (JSON):
${JSON.stringify(formData, null, 2)}

Your reports must meet professional clinical standards and be appropriate for:
- Insurance documentation and reimbursement
- Educational planning (IEPs, 504s)
- Medical referrals and consultations
- Family education and counseling
- Interdisciplinary team communication
- Treatment planning and goal setting

Return **only** the completed HTML report without any code block formatting or wrapper syntax. If you cannot generate a complete report due to insufficient data, return the insufficient data error message instead.`;

  return { systemPrompt, userPrompt };
}

// Example usage and test cases
const testCases = [
  {
    input: { 
      childName: "John Doe", 
      age: 5, 
      assessmentDate: "2024-01-15",
      cognitiveScore: 85,
      languageScore: 70
    },
    expectedBehavior: "Should generate a complete assessment report with all sections filled including needs identification in HTML format"
  },
  {
    input: {
      childName: "Jane Smith",
      age: 3,
      assessmentDate: "2024-02-10",
      motorSkills: "delayed",
      socialSkills: "typical"
    },
    expectedBehavior: "Should highlight motor delays while noting typical social development and identify specific needs in HTML format"
  },
  {
    input: {},
    expectedBehavior: "Should return insufficient data error message when no data is provided"
  },
  {
    input: {
      testField: "test",
      placeholderField: "N/A",
      emptyField: ""
    },
    expectedBehavior: "Should return insufficient data error message when only test/placeholder data is provided"
  }
];

// Enhanced validation function to test prompt effectiveness
function validateReportGeneration(response, expectedBehavior) {
  // Check if response is an error message (insufficient data)
  if (response.includes('Insufficient Data for Report Generation')) {
    return true; // This is valid behavior for insufficient data
  }

  const hasRequiredSections = [
    '<h1>', // Main title
    '<h3>Test Overview</h3>', 
    '<h3>Results</h3>',
    '<h3>Strengths</h3>',
    '<h3>Areas of Concern</h3>',
    '<h3>Needs</h3>',
    '<h3>Clinical Impressions</h3>',
    '<h3>Recommendations</h3>',
    '<h3>Report Confidence Assessment</h3>'
  ].every(section => response.includes(section));
  
  if (!hasRequiredSections) {
    console.warn("Generated report missing required sections");
    return false;
  }
  
  // Check for proper HTML formatting
  const hasProperFormatting = response.includes('<strong>') && response.includes('<p>');
  if (!hasProperFormatting) {
    console.warn("Report lacks proper HTML formatting");
    return false;
  }

  // Check for confidence assessment
  const hasConfidenceAssessment = response.includes('Data Completeness') && response.includes('Limitations');
  if (!hasConfidenceAssessment) {
    console.warn("Report missing confidence assessment");
    return false;
  }
  
  return true;
}

module.exports = {
  buildAssessmentReportPrompt,
  validateReportGeneration,
  testCases
};
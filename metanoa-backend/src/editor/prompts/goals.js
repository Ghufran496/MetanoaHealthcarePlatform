const buildGoalsPrompt = (reports, patientName='Patient') => {
    const systemPrompt =
    "You are a licensed pediatric speech-language pathologist experienced in interpreting assessment data and creating family-centered therapy plans based on IEP principles.";

    const userPrompt = `You are provided with assessment reports for a child, ${patientName}. The reports include child information, test overview, results (scores and observations), strengths, areas of concern, clinical impressions, and recommendations.
    
    Your task is to:
    <ul>
    <li>Synthesize the findings from the three reports to create a comprehensive developmental profile focused on speech and language.</li>
    <li>Identify key patterns (e.g., consistent delays in specific domains) and highlight ${patientName}'s strengths and areas of concern.</li>
    <li>Develop a therapy plan inspired by IEP principles, including:
        <ul>
        <li>3–5 SMART (Specific, Measurable, Achievable, Relevant, Time-bound) goals addressing ${patientName}'s speech and language needs.</li>
        <li>Recommended interventions (e.g., speech therapy, parent training) based on evidence-based practices in speech-language pathology.</li>
        <li>Suggestions for multidisciplinary collaboration (e.g., involving parents, other professionals).</li>
        <li>Methods for progress monitoring (e.g., data collection, reassessment timelines).</li>
        </ul>
    </li>
    <li>Avoid making a definitive diagnosis; instead, use the clinical impressions provided in the reports.</li>
    <li>Ensure recommendations are practical, family-centered, and suitable for a multidisciplinary team to review.</li>
    </ul>

Output:
Return the therapy plan as complete HTML following exactly the provided structure below. Replace all bracketed placeholders with the synthesized content but keep the overall format, section headings, and goal enumeration intact. Enumerate the therapy goals clearly as "Goal 1", "Goal 2", etc. Do not wrap the HTML in any code fences and do not add extra commentary outside the HTML.

<h1>Speech and Language Profile for ${patientName}</h1>

<h3>Child Profile</h3>
<p>[Child Profile]</p>

<h3>Synthesized Findings</h3>
<p>[Synthesized Findings]</p>

<h3>Therapy Goals</h3>
<ul>
<li><strong>Goal 1:</strong> [Goal 1 Text]</li>
<li><strong>Goal 2:</strong> [Goal 2 Text]</li>
<li><strong>Goal 3:</strong> [Goal 3 Text] (if applicable)</li>
<li><strong>Goal 4:</strong> [Goal 4 Text] (if applicable)</li>
<li><strong>Goal 5:</strong> [Goal 5 Text] (if applicable)</li>
</ul>

<h3>Intervention Recommendations</h3>
<ul>
<li>[Intervention Recommendations]</li>
</ul>

<h3>Multidisciplinary Collaboration</h3>
<ul>
<li>[Multidisciplinary Collaboration]</li>
</ul>

<h3>Progress Monitoring</h3>
<ul>
<li>[Progress Monitoring]</li>
</ul>

<h3>Further Evaluation</h3>
<ul>
<li>[Further Evaluation]</li>
</ul>

<h3>Parent Summary</h3>
<ul>
<li>[Parent Summary]</li>
</ul>

    
    `;

    return {
        systemPrompt,
        userPrompt
    };

}


module.exports = { buildGoalsPrompt };
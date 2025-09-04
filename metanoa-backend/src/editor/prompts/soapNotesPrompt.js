function buildSoapNotesPrompt(session_notes) {
    // Enhanced system role for multi-disciplinary expertise with strict data usage constraints
    const systemPrompt = 'You are a senior clinical therapist experienced in SOAP documentation across speech therapy, occupational therapy, and physical therapy. You produce concise, clinically accurate SOAP notes suitable for medical records and team communication. CRITICAL: Use ONLY information explicitly provided in the session notes. Do not infer, assume, or fabricate details, metrics, or outcomes. Generate SOAP notes ONLY if the input contains sufficient clinical detail for each section (Subjective, Objective, Assessment, Plan). If not sufficient, return the "Insufficient Data" HTML message. Never invent missing content.';

    // Enhanced user prompt with data validation, sufficiency checks, and improved structure
    const userPrompt = `IMPORTANT: Before writing SOAP notes, you MUST first evaluate the provided session notes for data sufficiency:

DATA SUFFICIENCY REQUIREMENTS:
- Subjective: client/parent report, presenting concerns, context, background
- Objective: measurable data (trials, accuracy, cues), observations, assessments performed
- Assessment: clinical interpretation tied to Objective/Subjective data
- Plan: next steps, dosage/frequency, targets, home program, follow-up

MINIMUM THRESHOLDS TO PROCEED:
- At least 3 of the 4 sections must have meaningful content
- Each section must contain substantial information (not just placeholders)
- Critical elements like measurable data or clinical interpretation must be present

DATA QUALITY FILTERS:
- Reject notes containing: "test", "n/a", "same as last time", "no updates", "—", "placeholder"
- Reject notes with <30 meaningful characters per section
- Reject notes with repeated boilerplate or generic text
- Reject notes that appear to be incomplete or placeholder entries

FALLBACK BEHAVIOR:
- If data is insufficient: Return the "Insufficient Data" HTML message
- If data is partially complete: Generate partial notes with clear limitations noted
- Only generate full SOAP notes if you have comprehensive, valid clinical data

If the session notes are insufficient or appear to be test/placeholder data, respond with:
<h3>SOAP Notes – Insufficient Data</h3>
<p>Unable to generate SOAP notes due to insufficient clinical detail in the session notes.</p>
<p>Please include the following information:</p>
<ul>
<li><strong>Subjective:</strong> client/parent report, context, presenting concerns</li>
<li><strong>Objective:</strong> measurable data (e.g., accuracy/trials, type of cues), observations</li>
<li><strong>Assessment:</strong> clinical interpretation tied to Objective data</li>
<li><strong>Plan:</strong> specific next steps, dosage/frequency, targets, home program</li>
</ul>

Only proceed with SOAP note generation if you have sufficient, valid clinical data.

Convert the following session notes into detailed SOAP notes format:

${session_notes}

CLINICAL DOCUMENTATION REQUIREMENTS:
- Use ONLY information explicitly provided in the session notes
- For each Assessment statement, reference specific Objective evidence (e.g., "Based on 60% accuracy over 20 trials with moderate cues")
- Adapt terminology by discipline if cues exist:
  - Speech: articulation/language/pragmatics, fluency, voice, swallowing
  - OT: sensory processing, fine motor, ADLs, cognitive skills
  - PT: gait, strength, range of motion, balance, mobility
- If discipline is unclear, use neutral clinical terms
- No diagnoses unless explicitly stated
- No CPT/ICD codes unless provided
- No new patient identifiers
- Avoid definitive claims without supporting Objective data—use qualified language when limited

Format your response as clean HTML with the following structure:

<h3>SUBJECTIVE</h3>
<p>[Patient's self-reported information, concerns, and perceptions - use only provided data]</p>

<h3>OBJECTIVE</h3>
<p>[Observable data, measurements, and clinical findings - reference specific numbers/trials if provided]</p>

<h3>ASSESSMENT</h3>
<p>[Professional analysis and interpretation of the data - link to specific Objective evidence]</p>

<h3>PLAN</h3>
<p>[Treatment recommendations and next steps - include only what was specified]</p>

<h3>Limitations</h3>
<p>[Note any limitations based on available data or missing information]</p>

<h3>Documentation Confidence</h3>
<p><strong>Data Completeness:</strong> [X]% - [High/Medium/Low] confidence in note accuracy</p>
<p><strong>Source Quality:</strong> [Assess the quality and completeness of provided session notes]</p>

CONDITIONAL CONTENT RULES:
- If an element is missing, state "Insufficient data to document [Section]." Do not fill with generic text
- Use numeric specificity only when present. Otherwise, state "accuracy not reported" or "trials not reported"
- In Plan, only include frequency/dosage/targets if provided. Otherwise, instruct to specify them
- If data is insufficient for a section, state "Unable to assess [area] due to insufficient data"

Return only the HTML content without any markdown formatting, code blocks, or extra characters. If you cannot generate complete SOAP notes due to insufficient data, return the insufficient data error message instead.`;

    return { systemPrompt, userPrompt };
}

module.exports = { buildSoapNotesPrompt };
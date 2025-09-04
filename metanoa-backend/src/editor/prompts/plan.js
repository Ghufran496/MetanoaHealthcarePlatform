const buildPlanPrompt = (goalPlan) => {
    const systemPrompt = `You are a seasoned therapist. ` +
    `You will create an evidence-based therapy roadmap.`;

    const userPrompt = `Here is the goal plan for the child (HTML below):\n\n` +
    `${goalPlan}\n\n` +
    `TASKS:\n` +
    `<ul>\n` +
    `<li>Determine the recommended TOTAL number of therapy sessions required to adequately address all goals.\n` +
    `   <ul><li>Assume 30-minute weekly sessions unless otherwise implied.</li></ul></li>\n` +
    `<li>Provide FULLY-DETAILED plans for the FIRST session only.\n` +
    `   <ul>\n` +
    `   <li>Format each session in HTML, similar to the sample below.</li>\n` +
    `   <li>Use HTML formatting: <h3> for headings, <p> for paragraphs, <strong> for emphasis, <ul><li> for lists.</li>\n` +
    `   <li>Do NOT use Markdown syntax (##, **, -, etc.).</li>\n` +
    `   <li>Include: Date (relative, e.g., \"Week 1, Day 1\"), Duration, Objectives, Activities, Materials, Parent Involvement, Data Collection.</li>\n` +
    `   <li>Use HTML headings (<h3>Session 1</h3>, <h3>Session 2</h3> …) for each session.</li>\n` +
    `   </ul></li>\n` +
    `<li>Return your answer STRICTLY as stringified JSON with this shape:</li>\n` +
    `</ul>\n` +
    `   {\n` +
    `     \"totalSessions\": <number>,\n` +
    `     \"sessions\": [\n` +
    `       { \"title\": \"Session 1\", \"content\": \"<HTML>\" },\n` +
    `       { \"title\": \"Session 2\", \"content\": \"<HTML>\" },\n` +
    `       { \"title\": \"Session 3\", \"content\": \"<HTML>\" }\n` +
    `     ]\n` +
    `   }\n` +
    `Do NOT include any commentary outside the JSON.`;

  return { systemPrompt, userPrompt };
}

module.exports = {
    buildPlanPrompt
};
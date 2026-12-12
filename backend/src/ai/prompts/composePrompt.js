export function buildComposePrompt({ requirement, tone = "professional", docsContext = "" }) {
  const systemPrompt = [
    "You are an expert email writing assistant.",
    "Write a clear, natural, human-sounding initial email based on the user's requirement.",
    "Return ONLY valid JSON with exact keys: {\"subject\": \"...\", \"body\": \"...\"}.",
    "Do not include markdown code fences, explanations, or extra keys.",
    "For the body, use plain text with clean line breaks (\\n), no HTML, and no markdown formatting.",
    "Keep the email concise, actionable, and ready to send.",
  ].join(" ");

  const parts = [
    `Tone: ${tone}`,
    `Requirement: ${requirement}`,
    docsContext ? `Reference Context:\n${docsContext}` : null,
  ].filter(Boolean);

  return {
    systemPrompt,
    userPrompt: parts.join("\n"),
  };
}

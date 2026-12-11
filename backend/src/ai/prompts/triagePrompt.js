// Stage 2: Email Triage & Summary JSON Prompt Template
export function buildTriagePrompt({ subject, bodyText }) {
  return {
    systemPrompt:
      "Analyze the email and return JSON with summary, priority (high|medium|low), and category (needs_reply|waiting_for_reply|fyi).",
    userPrompt: `Subject: ${subject}\n\nBody:\n${bodyText}`,
  };
}

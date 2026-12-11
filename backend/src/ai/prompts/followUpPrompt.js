// Stage 2: Smart Follow-up Prompt Template
export function buildFollowUpPrompt({ subject, previousMessages, attemptNumber }) {
  return {
    systemPrompt:
      "You are a polite professional assistant. Write a short follow-up email.",
    userPrompt: `Subject: ${subject}\nFollow-up Attempt: #${attemptNumber}\n\nPrevious Messages:\n${previousMessages}`,
  };
}

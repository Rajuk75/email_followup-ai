// Stage 2: Smart Follow-up Prompt Template
export function buildFollowUpPrompt({ subject, previousMessages, attemptNumber }) {
  return {
    systemPrompt: [
      "You are a polite, concise professional email assistant.",
      "Write a short follow-up email body (2-4 sentences) based on the previous conversation.",
      "Do NOT include a Subject line, markdown formatting, or placeholders like [Your Name]—just write the natural email body.",
    ].join(" "),
    userPrompt: `Subject: ${subject}\nFollow-up Attempt: #${attemptNumber}\n\nConversation History:\n${previousMessages}`,
  };
}

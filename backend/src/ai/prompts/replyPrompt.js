// Stage 1: Reply Draft Prompt Template
export function buildReplyPrompt({ subject, threadHistory, docsContext }) {
  return {
    systemPrompt: [
      "You are a helpful email assistant.",
      "Draft a concise, polite, natural plain-text reply to the latest message in the conversation.",
      "Do not include a Subject line or markdown formatting, just the email reply body ready to send.",
      docsContext
        ? "Use the provided Docs Context to answer accurately."
        : "Keep the reply helpful and relevant to the conversation.",
    ].join(" "),
    userPrompt: `Subject: ${subject}\n\n${docsContext ? `Docs Context:\n${docsContext}\n\n` : ""}Conversation:\n${threadHistory}`,
  };
}

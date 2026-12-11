// Stage 1: Reply Draft Prompt Template
export function buildReplyPrompt({ subject, threadHistory, docsContext }) {
  return {
    systemPrompt:
      "You are a helpful email assistant. Draft a concise, polite reply using ONLY the provided docs context.",
    userPrompt: `Subject: ${subject}\n\nDocs Context:\n${docsContext || "None"}\n\nConversation:\n${threadHistory}`,
  };
}

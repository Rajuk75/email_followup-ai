// Stage 2: Combine Thread History + Retrieved Knowledge Docs
export async function buildEmailContext({ thread, retrievedChunks = [] }) {
  const threadHistory = (thread?.messages || [])
    .map((m) => `${m.isFromMe ? "You" : m.fromEmail}: ${m.bodyText || m.snippet || ""}`)
    .join("\n---\n");

  const docsContext = retrievedChunks.map((c) => c.chunkText).join("\n\n");
  return { threadHistory, docsContext };
}

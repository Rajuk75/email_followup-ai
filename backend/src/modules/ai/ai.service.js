import llmClient from "../../ai/llm/llmClient.js";
import { buildReplyPrompt } from "../../ai/prompts/replyPrompt.js";

class AiService {
  async generateReplyForThread(userId, threadId) {
    // Stage 1/2: Fetch thread + docs context -> buildReplyPrompt -> llmClient.generateText
    const prompt = buildReplyPrompt({
      subject: "",
      threadHistory: "",
      docsContext: "",
    });
    const reply = await llmClient.generateText(prompt);
    return { userId, threadId, reply };
  }
}

export default new AiService();

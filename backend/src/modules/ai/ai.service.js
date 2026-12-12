import llmClient from "../../ai/llm/llmClient.js";
import { buildComposePrompt } from "../../ai/prompts/composePrompt.js";
import { buildReplyPrompt } from "../../ai/prompts/replyPrompt.js";
import gmailRepo from "../gmail/gmail.repo.js";
import logger from "../../utils/logger.js";

class AiService {
  async draftInitialEmail({ requirement, tone = "professional" }) {
    logger.debug(`ai.service.js >>>> draftInitialEmail() | tone: ${tone}`);
    const prompt = buildComposePrompt({ requirement, tone });
    const raw = await llmClient.generateText({
      ...prompt,
      responseMimeType: "application/json",
    });

    const cleaned = raw.replace(/```json\s*|```/gi, "").trim();
    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (err) {
      logger.error(`ai.service.js >>>> draftInitialEmail() JSON parse failed: ${err.message}`);
      throw new Error("AI returned an invalid email draft format");
    }

    const subject = (parsed?.subject || "").trim();
    const body = (parsed?.body || "").trim();
    if (!subject || !body) {
      throw new Error("AI draft is missing subject or body");
    }

    logger.info(`ai.service.js >>>> Drafted initial email (subject: "${subject}")`);
    return { subject, body };
  }

  async generateReplyForThread(userId, threadId) {
    const thread = await gmailRepo.findThreadWithMessages(userId, threadId);
    if (!thread) {
      throw new Error("Email thread not found");
    }

    const threadHistory = thread.messages
      .map((m) => `${m.isFromMe ? "You" : m.fromEmail}: ${m.bodyText || m.snippet || ""}`)
      .join("\n\n");

    const prompt = buildReplyPrompt({
      subject: thread.subject || "",
      threadHistory,
      docsContext: "",
    });
    const reply = await llmClient.generateText(prompt);
    logger.info(`ai.service.js >>>> Generated reply for thread ${threadId}`);
    return { userId, threadId, reply };
  }
}

export default new AiService();

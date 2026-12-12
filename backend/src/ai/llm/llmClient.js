import { GoogleGenAI } from "@google/genai";
import config from "../../config/config.js";
import logger from "../../utils/logger.js";

class LlmClient {
  constructor() {
    if (config.GEMINI_API_KEY) {
      this.ai = new GoogleGenAI({
        apiKey: config.GEMINI_API_KEY,
        httpOptions: { timeout: 30000 },
      });
      this.modelName = config.GEMINI_MODEL || "gemini-3.5-flash-lite";
      logger.debug(`llmClient.js >>>> Initialized successfully with Gemini API (${this.modelName})`);
    } else {
      logger.warn("llmClient.js >>>> GEMINI_API_KEY is not set. AI features are disabled.");
      this.ai = null;
    }
  }

  async generateText({ systemPrompt, userPrompt, temperature = 0.4, responseMimeType }) {
    if (!this.ai) {
      throw new Error("GEMINI_API_KEY is not configured in .env");
    }

    const generationConfig = { temperature };
    if (systemPrompt) {
      generationConfig.systemInstruction = systemPrompt;
    }
    if (responseMimeType) {
      generationConfig.responseMimeType = responseMimeType;
    }

    const response = await this.ai.models.generateContent({
      model: this.modelName,
      contents: userPrompt,
      config: generationConfig,
    });

    return response.text?.trim() || "";
  }
}

export default new LlmClient();

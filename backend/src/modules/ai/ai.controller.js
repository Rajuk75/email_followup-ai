import aiService from "./ai.service.js";
import logger from "../../utils/logger.js";
import {
  setBadRequest,
  setServerError,
  setSuccess,
} from "../../utils/responseHelper.js";

class AiController {
  async draftEmail(req, res) {
    try {
      const { requirement, tone } = req.body;
      if (!requirement || !String(requirement).trim()) {
        return setBadRequest(res, { message: "requirement is required" });
      }

      const data = await aiService.draftInitialEmail({
        requirement: String(requirement).trim(),
        tone: tone ? String(tone).trim() : "professional",
      });

      return setSuccess(res, {
        message: "Email draft generated successfully",
        data,
      });
    } catch (err) {
      logger.error(`ai.controller.js >>>> draftEmail error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }

  async generateReply(req, res) {
    try {
      const { threadId } = req.body;
      if (!threadId) {
        return setBadRequest(res, { message: "threadId is required" });
      }

      const data = await aiService.generateReplyForThread(req.user.id, threadId);
      return setSuccess(res, {
        message: "AI reply generated successfully",
        data,
      });
    } catch (err) {
      logger.error(`ai.controller.js >>>> generateReply error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }
}

export default new AiController();

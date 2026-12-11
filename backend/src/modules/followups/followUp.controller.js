import followUpService from "./followUp.service.js";
import logger from "../../utils/logger.js";
import {
  setBadRequest,
  setCreateSuccess,
  setNotFoundError,
  setServerError,
  setSuccess,
} from "../../utils/responseHelper.js";

class FollowUpController {
  async list(req, res) {
    try {
      const { status } = req.query;
      const followUps = await followUpService.getFollowUps(req.user.id, status);
      return setSuccess(res, {
        message: "Follow-ups fetched successfully",
        count: followUps.length,
        followUps,
      });
    } catch (err) {
      logger.error(`followUp.controller.js >>>> list error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }

  async create(req, res) {
    try {
      const { threadId, dueAt, aiDraftReply } = req.body;
      if (!threadId || !dueAt) {
        return setBadRequest(res, { message: "threadId and dueAt are required" });
      }

      const followUp = await followUpService.createFollowUp(req.user.id, {
        threadId,
        dueAt,
        aiDraftReply,
      });
      return setCreateSuccess(res, {
        message: "Follow-up scheduled successfully",
        followUp,
      });
    } catch (err) {
      logger.error(`followUp.controller.js >>>> create error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }

  async resolve(req, res) {
    try {
      const followUp = await followUpService.resolveFollowUp(
        req.params.id,
        req.user.id
      );
      return setSuccess(res, {
        message: "Follow-up marked as resolved",
        followUp,
      });
    } catch (err) {
      logger.error(`followUp.controller.js >>>> resolve error: ${err.message}`);
      if (err.status === 404) return setNotFoundError(res, { message: err.message });
      return setServerError(res, { message: err.message });
    }
  }

  async snooze(req, res) {
    try {
      const days = Number(req.body?.days) || 2;
      const followUp = await followUpService.snoozeFollowUp(
        req.params.id,
        req.user.id,
        days
      );
      return setSuccess(res, {
        message: `Follow-up snoozed for ${days} day(s)`,
        followUp,
      });
    } catch (err) {
      logger.error(`followUp.controller.js >>>> snooze error: ${err.message}`);
      if (err.status === 404) return setNotFoundError(res, { message: err.message });
      return setServerError(res, { message: err.message });
    }
  }
}

export default new FollowUpController();

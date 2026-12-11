import reminderService from "./reminder.service.js";
import logger from "../../utils/logger.js";
import {
  setBadRequest,
  setCreateSuccess,
  setNotFoundError,
  setServerError,
  setSuccess,
} from "../../utils/responseHelper.js";

class ReminderController {
  async list(req, res) {
    try {
      const { status } = req.query;
      const reminders = await reminderService.getReminders(req.user.id, status);
      return setSuccess(res, {
        message: "Reminders fetched successfully",
        count: reminders.length,
        reminders,
      });
    } catch (err) {
      logger.error(`reminder.controller.js >>>> list error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }

  async create(req, res) {
    try {
      const { threadId, title, remindAt, channel } = req.body;
      if (!title || !remindAt) {
        return setBadRequest(res, { message: "title and remindAt are required" });
      }

      const reminder = await reminderService.createReminder(req.user.id, {
        threadId,
        title,
        remindAt,
        channel,
      });
      return setCreateSuccess(res, {
        message: "Reminder created successfully",
        reminder,
      });
    } catch (err) {
      logger.error(`reminder.controller.js >>>> create error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }

  async markDone(req, res) {
    try {
      const reminder = await reminderService.completeReminder(
        req.params.id,
        req.user.id
      );
      return setSuccess(res, {
        message: "Reminder marked as done",
        reminder,
      });
    } catch (err) {
      logger.error(`reminder.controller.js >>>> markDone error: ${err.message}`);
      if (err.status === 404) return setNotFoundError(res, { message: err.message });
      return setServerError(res, { message: err.message });
    }
  }

  async remove(req, res) {
    try {
      await reminderService.deleteReminder(req.params.id, req.user.id);
      return setSuccess(res, { message: "Reminder deleted successfully" });
    } catch (err) {
      logger.error(`reminder.controller.js >>>> remove error: ${err.message}`);
      if (err.status === 404) return setNotFoundError(res, { message: err.message });
      return setServerError(res, { message: err.message });
    }
  }
}

export default new ReminderController();

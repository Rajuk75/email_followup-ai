import gmailConnectService from "../gmailConnect/gmailConnect.service.js";
import gmailService from "./gmail.service.js";
import logger from "../../utils/logger.js";
import {
  setBadRequest,
  setCreateSuccess,
  setNotAuthorized,
  setServerError,
  setSuccess,
} from "../../utils/responseHelper.js";

class GmailController {
  async sendEmail(req, res) {
    try {
      const conn = await gmailConnectService.getAuthenticatedClient(req.user.id);
      if (!conn) {
        return setNotAuthorized(res, {
          message: "No connected Gmail account found. Please connect Gmail first.",
        });
      }

      const { to, cc, bcc, subject, body, followUpDays, sendHour, maxAttempts } = req.body;
      if (!to || !subject || !body) {
        return setBadRequest(res, {
          message: "to, subject, and body are required",
        });
      }

      const data = await gmailService.sendAndTrackEmail(conn, req.user.id, {
        to,
        cc: cc?.trim() || undefined,
        bcc: bcc?.trim() || undefined,
        subject,
        body,
        followUpDays: followUpDays !== undefined ? Number(followUpDays) : 2,
        sendHour: sendHour !== undefined ? Number(sendHour) : 9,
        maxAttempts: Number(maxAttempts) || 3,
      });

      return setCreateSuccess(res, {
        message: "Email sent and added to tracked mails",
        data,
      });
    } catch (err) {
      logger.error(`gmail.controller.js >>>> sendEmail error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }

  async getTrackedMails(req, res) {
    try {
      const mails = await gmailService.getTrackedMails(req.user.id);
      return setSuccess(res, {
        message: "Tracked mails fetched successfully",
        count: mails.length,
        mails,
      });
    } catch (err) {
      logger.error(`gmail.controller.js >>>> getTrackedMails error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }

  async replyToEmail(req, res) {
    try {
      const conn = await gmailConnectService.getAuthenticatedClient(req.user.id);
      if (!conn) {
        return setNotAuthorized(res, {
          message: "Gmail not connected yet. Visit /v1/gmail/connect first.",
        });
      }

      const { to, subject, body, threadId, messageId } = req.body;
      if (!to || !subject || !body || !threadId) {
        return setBadRequest(res, {
          message: "to, subject, body, and threadId are required",
        });
      }

      const sentMessage = await gmailService.replyToEmail(conn.authClient, {
        userId: req.user.id,
        account: conn.account,
        to,
        subject,
        body,
        threadId,
        messageId,
      });

      return setCreateSuccess(res, {
        message: "Reply sent successfully in thread",
        sentMessage,
      });
    } catch (err) {
      logger.error(`gmail.controller.js >>>> replyToEmail error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }
}

export default new GmailController();

import gmailConnectService from "./gmailConnect.service.js";
import logger from "../../utils/logger.js";
import {
  setBadRequest,
  setServerError,
  setSuccess,
} from "../../utils/responseHelper.js";

class GmailConnectController {
  redirectToGoogle(req, res) {
    try {
      const userId = req.user?.id || null;
      logger.debug("gmailConnect.controller.js >>>> Redirecting to Google consent screen");
      const authUrl = gmailConnectService.getGoogleAuthUrl(userId);
      return res.redirect(authUrl);
    } catch (err) {
      logger.error(`gmailConnect.controller.js >>>> redirectToGoogle error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }

  async googleCallback(req, res) {
    try {
      const { code, state, error } = req.query;
      if (error) {
        logger.warn(`gmailConnect.controller.js >>>> Google OAuth error: ${error}`);
        return setBadRequest(res, { message: `Google OAuth error: ${error}` });
      }
      if (!code) {
        return setBadRequest(res, { message: "Missing authorization code" });
      }

      const data = await gmailConnectService.handleGoogleCallback(code, state);
      return setSuccess(res, {
        message: "Gmail connected successfully!",
        data,
        nextStep: "Visit GET /v1/gmail/messages to fetch your recent emails",
      });
    } catch (err) {
      logger.error(`gmailConnect.controller.js >>>> googleCallback error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }

  async listAccounts(req, res) {
    try {
      const data = await gmailConnectService.listConnectedAccounts(req.user.id);
      return setSuccess(res, {
        message: "Connected Gmail accounts fetched",
        data,
      });
    } catch (err) {
      logger.error(`gmailConnect.controller.js >>>> listAccounts error: ${err.message}`);
      return setServerError(res, { message: err.message });
    }
  }
}

export default new GmailConnectController();

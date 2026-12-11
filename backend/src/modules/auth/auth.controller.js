import authService from "./auth.service.js";
import logger from "../../utils/logger.js";
import {
  setBadRequest,
  setNotAuthorized,
  setServerError,
  setSuccess,
} from "../../utils/responseHelper.js";

class AuthController {
  async login(req, res) {
    try {
      const { email, password } = req.body;
      logger.debug(`auth.controller.js >>>> login request for email: ${email}`);

      if (!email || !password) {
        return setBadRequest(res, { message: "email and password are required" });
      }

      const data = await authService.login({ email, password });
      logger.info(`auth.controller.js >>>> User logged in: ${email}`);
      return setSuccess(res, {
        message: "Login successful",
        data,
      });
    } catch (err) {
      logger.error(`auth.controller.js >>>> login error: ${err.message}`);
      if (err.message.includes("Invalid")) {
        return setNotAuthorized(res, { message: err.message });
      }
      return setServerError(res, { message: err.message });
    }
  }

  async refreshToken(req, res) {
    try {
      logger.debug("auth.controller.js >>>> refreshToken request received");
      const token = req.body?.refreshToken || req.cookies?.refreshToken;
      if (!token) {
        return setBadRequest(res, { message: "refreshToken is required" });
      }

      const data = await authService.refreshAccessToken(token);
      return setSuccess(res, {
        message: "Tokens refreshed successfully",
        data,
      });
    } catch (err) {
      logger.error(`auth.controller.js >>>> refreshToken error: ${err.message}`);
      return setNotAuthorized(res, { message: "Invalid or expired refresh token" });
    }
  }
}

export default new AuthController();

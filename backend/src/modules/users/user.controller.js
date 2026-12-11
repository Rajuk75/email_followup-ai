import userService from "./user.service.js";
import logger from "../../utils/logger.js";
import {
  setBadRequest,
  setConflictError,
  setCreateSuccess,
  setNotAuthorized,
  setNotFoundError,
  setServerError,
  setSuccess,
} from "../../utils/responseHelper.js";

class UserController {
  async register(req, res) {
    try {
      const { name, email, password } = req.body;
      logger.debug(`user.controller.js >>>> register request received for email: ${email}`);

      if (!email || !password) {
        return setBadRequest(res, { message: "email and password are required" });
      }

      const data = await userService.register({ name, email, password });
      logger.info(`user.controller.js >>>> User registered: ${email}`);
      return setCreateSuccess(res, {
        message: "User registered successfully",
        data,
      });
    } catch (err) {
      logger.error(`user.controller.js >>>> register error: ${err.message}`);
      if (err.message.includes("already exists")) {
        return setConflictError(res, { message: err.message });
      }
      return setServerError(res, { message: err.message });
    }
  }

  async login(req, res) {
    try {
      const { email, password } = req.body;
      logger.debug(`user.controller.js >>>> login request received for email: ${email}`);

      if (!email || !password) {
        return setBadRequest(res, { message: "email and password are required" });
      }

      const data = await userService.login({ email, password });
      logger.info(`user.controller.js >>>> User logged in: ${email}`);
      return setSuccess(res, {
        message: "Login successful",
        data,
      });
    } catch (err) {
      logger.error(`user.controller.js >>>> login error: ${err.message}`);
      if (err.message.includes("Invalid")) {
        return setNotAuthorized(res, { message: err.message });
      }
      return setServerError(res, { message: err.message });
    }
  }

  async refreshToken(req, res) {
    try {
      logger.debug("user.controller.js >>>> refreshToken request received");
      const token = req.body?.refreshToken || req.cookies?.refreshToken;
      if (!token) {
        return setBadRequest(res, { message: "refreshToken is required" });
      }

      const data = await userService.refreshAccessToken(token);
      logger.debug("user.controller.js >>>> Token pair refreshed successfully");
      return setSuccess(res, {
        message: "Tokens refreshed successfully",
        data,
      });
    } catch (err) {
      logger.error(`user.controller.js >>>> refreshToken error: ${err.message}`);
      return setNotAuthorized(res, { message: "Invalid or expired refresh token" });
    }
  }

  async getMe(req, res) {
    try {
      logger.debug(`user.controller.js >>>> getMe request for userId: ${req.user.id}`);
      const data = await userService.getProfile(req.user.id);
      return setSuccess(res, {
        message: "User profile fetched",
        data,
      });
    } catch (err) {
      logger.error(`user.controller.js >>>> getMe error: ${err.message}`);
      if (err.message.includes("not found")) {
        return setNotFoundError(res, { message: err.message });
      }
      return setServerError(res, { message: err.message });
    }
  }
}

export default new UserController();

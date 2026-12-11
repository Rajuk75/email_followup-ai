import bcrypt from "bcryptjs";
import userRepo from "../users/user.repo.js";
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
} from "../../utils/jwt.js";
import logger from "../../utils/logger.js";

class AuthService {
  async login({ email, password }) {
    try {
      const user = await userRepo.findByEmail(email);
      if (!user || !user.passwordHash || !user.isActive) {
        throw new Error("Invalid email or password");
      }

      const isMatch = await bcrypt.compare(password, user.passwordHash);
      if (!isMatch) {
        throw new Error("Invalid email or password");
      }

      const safeUser = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      };
      const payload = { id: safeUser.id, email: safeUser.email, role: safeUser.role };
      const [accessToken, refreshToken] = await Promise.all([
        generateAccessToken(payload),
        generateRefreshToken(payload),
      ]);

      logger.info(`auth.service.js >>>> User logged in: ${email} (role: ${user.role})`);
      logger.debug(`auth.service.js >>>> Access & refresh tokens generated for ${email}`);
      return { user: safeUser, accessToken, refreshToken };
    } catch (err) {
      logger.error(`auth.service.js >>>> login error: ${err.message}`);
      throw err;
    }
  }

  async refreshAccessToken(refreshToken) {
    try {
      const decoded = verifyRefreshToken(refreshToken);
      const user = await userRepo.findById(decoded.id);
      if (!user || !user.isActive) {
        throw new Error("User not found or inactive");
      }

      const payload = { id: user.id, email: user.email, role: user.role };
      const [accessToken, newRefreshToken] = await Promise.all([
        generateAccessToken(payload),
        generateRefreshToken(payload),
      ]);

      logger.debug(`auth.service.js >>>> Refreshed JWT tokens for ${user.email}`);
      return { accessToken, refreshToken: newRefreshToken };
    } catch (err) {
      logger.error(`auth.service.js >>>> refreshAccessToken error: ${err.message}`);
      throw err;
    }
  }
}

export default new AuthService();

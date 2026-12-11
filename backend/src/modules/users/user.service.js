import bcrypt from "bcryptjs";
import userRepo from "./user.repo.js";
import logger from "../../utils/logger.js";

const SALT_ROUNDS = 10;

class UserService {
  async register({ name, email, password }) {
    const existing = await userRepo.findByEmail(email);
    if (existing) {
      throw new Error("User with this email already exists");
    }

    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await userRepo.createUser({ name, email, passwordHash });

    logger.info(`user.service.js >>>> User registered: ${email} (id: ${user.id})`);
    return { user };
  }

  async getProfile(userId) {
    const user = await userRepo.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }
    logger.debug(`user.service.js >>>> Fetched profile for userId: ${userId}`);
    return user;
  }
}

export default new UserService();

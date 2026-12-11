import jwt from "jsonwebtoken";
import config from "../config/config.js";

export function generateAccessToken(payload) {
  return jwt.sign({ ...payload, tokenType: "access" }, config.JWT.ACCESS_SECRET, {
    expiresIn: config.JWT.ACCESS_EXPIRES_IN,
  });
}

export function generateRefreshToken(payload) {
  return jwt.sign({ ...payload, tokenType: "refresh" }, config.JWT.REFRESH_SECRET, {
    expiresIn: config.JWT.REFRESH_EXPIRES_IN,
  });
}

export async function generateTokenPair(user) {
  const payload = { id: user.id, email: user.email, role: user.role };
  const [accessToken, refreshToken] = await Promise.all([
    generateAccessToken(payload),
    generateRefreshToken(payload),
  ]);
  return { accessToken, refreshToken };
}

export function verifyAccessToken(token) {
  return jwt.verify(token, config.JWT.ACCESS_SECRET);
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, config.JWT.REFRESH_SECRET);
}

export default {
  generateAccessToken,
  generateRefreshToken,
  generateTokenPair,
  verifyAccessToken,
  verifyRefreshToken,
};

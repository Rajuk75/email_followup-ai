import "dotenv/config";

export default {
  PORT: Number(process.env.PORT) || 3000,
  STAGE: process.env.NODE_ENV || "development",
  LOG_LEVEL: process.env.LOG_LEVEL || "info",
  ENABLE_FILE_LOGGING: process.env.ENABLE_FILE_LOGGING === "true",
  LOG_MAX_FILES: process.env.LOG_MAX_FILES || "14d",
  DATABASE_URL: process.env.DATABASE_URL || "",
  TOKEN_ENCRYPTION_KEY: process.env.TOKEN_ENCRYPTION_KEY || "",
  GEMINI_API_KEY: process.env.GEMINI_API_KEY || "",
  GEMINI_MODEL: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
  JWT: {
    ACCESS_SECRET: process.env.JWT_ACCESS_SECRET || "dev_access_secret_change_me",
    REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || "dev_refresh_secret_change_me",
    ACCESS_EXPIRES_IN: process.env.JWT_ACCESS_EXPIRES_IN || "15m",
    REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || "7d",
  },
  GOOGLE: {
    CLIENT_ID: process.env.GOOGLE_CLIENT_ID || "",
    CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET || "",
    REDIRECT_URI:
      process.env.GOOGLE_REDIRECT_URI ||
      "http://localhost:3000/v1/gmail/callback",
  },
};

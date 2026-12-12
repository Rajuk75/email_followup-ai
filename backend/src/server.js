import "dotenv/config";
import express from "express";
import cookieParser from "cookie-parser";
import http from "http";
import logger from "./utils/logger.js";
import config from "./config/config.js";
import { connectDatabase } from "./db/prisma.js";
import { setServerError } from "./utils/responseHelper.js";
import userRouter from "./modules/users/user.routes.js";
import authRouter from "./modules/auth/auth.routes.js";
import gmailConnectRouter from "./modules/gmailConnect/gmailConnect.routes.js";
import gmailRouter from "./modules/gmail/gmail.routes.js";
import aiRouter from "./modules/ai/ai.routes.js";
import { startEmailSyncScheduler } from "./schedulers/emailSyncScheduler.js";
import { startFollowUpScheduler } from "./schedulers/followUpScheduler.js";

const app = express();

app.use(cookieParser());

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", req.headers.origin || "*");
  res.header("Access-Control-Allow-Credentials", "true");
  res.header("Access-Control-Allow-Methods", "PUT, GET, POST, DELETE, OPTIONS, PATCH");
  res.header("Access-Control-Allow-Headers", "Origin, X-Requested-With, Content-Type, Accept, Authorization, Access-Control-Allow-Credentials");
  res.header("Access-Control-Max-Age", "86400");

  if (req.method === "OPTIONS") {
    return res.sendStatus(200);
  }
  next();
});

app.use((req, res, next) => {
  logger.info(`${req.method} ${req.protocol}://${req.hostname}:${config.PORT}${req.originalUrl}`);
  next();
});

app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// Health check API
app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Email AI Assistant Server is healthy",
    timestamp: new Date().toISOString(),
  });
});

// Root API check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Email AI Assistant Server is running",
    timestamp: new Date().toISOString(),
  });
});

// Module Routes
app.use("/v1", userRouter);
app.use("/v1", authRouter);
app.use("/v1", gmailConnectRouter);
app.use("/v1", gmailRouter);
app.use("/v1", aiRouter);

app.use((req, res) => {
  logger.warn(`server.js >>>> 404 Not Found: ${req.method} ${req.path}`);
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// Global Express Error Handler
app.use((err, req, res, next) => {
  logger.error(`server.js >>>> Global Error Caught: ${err.message}`);
  return setServerError(res, { message: err.message });
});

const startServer = async () => {
  try {
    await connectDatabase();

    // Start Reply Tracker & Auto Follow-up schedulers
    startEmailSyncScheduler();
    startFollowUpScheduler();

    const server = http.createServer(app);

    server.listen(config.PORT, () => {
      logger.info(`Server listening on port ${config.PORT}`);
    });
  } catch (err) {
    logger.error(`server.js >>>> Server startup failed: ${err.message}`);
    process.exit(1);
  }
};

startServer();

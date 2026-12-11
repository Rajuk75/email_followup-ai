import winston from "winston";
import { v4 as uuidv4 } from "uuid";
import "winston-daily-rotate-file";
import {
  LOG_FILENAME,
  DATE_PATTERN,
  MAX_FILES,
} from "../constants/logConstants.js";
import config from "../config/config.js";

const { combine, timestamp, printf } = winston.format;

const transports = [new winston.transports.Console()];

if (config.ENABLE_FILE_LOGGING) {
  const fileRotateTransport = new winston.transports.DailyRotateFile({
    filename: LOG_FILENAME,
    datePattern: DATE_PATTERN,
    maxFiles: config.LOG_MAX_FILES || MAX_FILES,
  });
  transports.push(fileRotateTransport);
}

const myFormat = printf(({ timestamp, level, message, meta, traceID }) => {
  return `${timestamp}|${level}|traceID: ${traceID}|${message}${meta ? "| " + JSON.stringify(meta) : ""}`;
});

const logger = winston.createLogger({
  level: config.LOG_LEVEL,
  format: combine(
    winston.format.colorize(),
    timestamp({ format: "MM-DD-YY HH:mm:ss" }),
    winston.format((info) => {
      if (!info.traceID) info.traceID = uuidv4();
      return info;
    })(),
    myFormat
  ),
  transports,
});

export default logger;

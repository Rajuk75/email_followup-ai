import pg from "pg";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import config from "../config/config.js";
import logger from "../utils/logger.js";
import prismaWrapper from "./prismaWrapper.js";

const { Pool } = pg;

const isRemoteSsl = config.DATABASE_URL.includes("sslmode=require") || config.DATABASE_URL.includes("neon.tech");

export const pool = new Pool({
  connectionString: config.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
  ...(isRemoteSsl ? { ssl: { rejectUnauthorized: false } } : {}),
});

pool.on("error", (err) => {
  logger.error(`prisma.js >>>> Unexpected pg.Pool error: ${err.message}`);
});

const adapter = new PrismaPg(pool);
const basePrisma = new PrismaClient({ adapter });
const prisma = prismaWrapper(basePrisma);

export async function connectDatabase() {
  const client = await pool.connect();
  await client.query("SELECT 1");
  client.release();
  logger.info("prisma.js >>>> PostgreSQL connected via pg.Pool + PrismaPg adapter");
}

export default prisma;

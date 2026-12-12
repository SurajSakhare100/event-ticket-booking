import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { Pool } from "pg";

const connectionString =
  process.env.NODE_ENV === "test" && process.env.TEST_DATABASE_URL
    ? process.env.TEST_DATABASE_URL
    : process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is not configured.");
}

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);

/**
 * Shared PrismaClient singleton backed by a pg connection pool.
 */
export const prisma = new PrismaClient({ adapter });

/**
 * Verifies database connectivity on startup.
 */
export async function connectDatabase(): Promise<void> {
  await prisma.$connect();
}

/**
 * Gracefully closes Prisma and the underlying PostgreSQL pool.
 */
export async function disconnectDatabase(): Promise<void> {
  await prisma.$disconnect();
  await pool.end();
}

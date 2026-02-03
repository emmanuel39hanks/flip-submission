import { PrismaClient } from "../../generated/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import "dotenv/config";

// 1. Load connection string
const connectionString = process.env.DATABASE_URL;

// 2. Validate environment
if (!connectionString) {
  throw new Error("DATABASE_URL is not set. Check your .env file.");
}

// 3. Create Pool (Standard pg driver)
const pool = new Pool({
  connectionString,
  // Explicitly pass undefined for ssl if it is part of the string, letting pg parse it.
  // However, adapter-pg sometimes needs explicit confirmation.
  // We already upgraded the string to verify-full, so pg will handle it.
});

// 4. Create Adapter
const adapter = new PrismaPg(pool);

// 5. Create Prisma Client with Adapter
const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

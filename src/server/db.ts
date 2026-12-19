import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";
import { attachDatabasePool } from "@vercel/functions";
import { Pool } from "pg";
import { requireEnv } from "@/server/env";

function createClient() {
  const pool = new Pool({
    connectionString: requireEnv("DATABASE_URL"),
    // Every function instance holds its own pool, so it stays small.
    max: 5,
    idleTimeoutMillis: 5_000,
    connectionTimeoutMillis: 10_000,
  });

  // An idle connection dropped by the database would otherwise crash the process.
  pool.on("error", (error) => console.error("[db] idle connection error", error.message));

  // Lets Vercel close idle connections before it suspends the instance.
  attachDatabasePool(pool);

  // Errors are logged where they are handled (see http.ts). Logging them here too
  // would report every ordinary "not found" as a database error.
  return new PrismaClient({ adapter: new PrismaPg(pool), log: ["warn"] });
}

const globalForDb = globalThis as unknown as { __db?: PrismaClient };

/**
 * The shared Prisma client. Created on first use, so importing this module
 * (during `next build`, or in a test) needs no database. Kept on `globalThis` so
 * hot reloads in development do not open a new pool each time.
 */
export function db(): PrismaClient {
  return (globalForDb.__db ??= createClient());
}

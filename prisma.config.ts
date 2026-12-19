import { existsSync } from "node:fs";
import path from "node:path";
import { defineConfig } from "prisma/config";

// Prisma does not read .env by itself when this file exists. On Vercel there is
// no such file, and variables that are already set always win.
if (existsSync(".env")) process.loadEnvFile(".env");

export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
  migrations: {
    path: path.join("prisma", "migrations"),
    seed: "node prisma/seed.ts",
  },
});

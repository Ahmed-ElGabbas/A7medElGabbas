import path from "node:path";
import { defineConfig } from "prisma/config";

// `prisma generate` needs no database address, so none is loaded here. Commands
// that do reach a database take DATABASE_URL from the environment.
export default defineConfig({
  schema: path.join("prisma", "schema.prisma"),
});

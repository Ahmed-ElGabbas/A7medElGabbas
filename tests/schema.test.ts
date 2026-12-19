import { existsSync, readFileSync } from "node:fs";
import { expect, it } from "vitest";

const models = (file: string) => {
  const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
  return text.slice(text.indexOf("datasource db")).trimEnd();
};

// Goes away with the NestJS project, when prisma/ becomes the only copy.
it.skipIf(!existsSync("backend"))("both backends describe the same database", () => {
  expect(models("prisma/schema.prisma")).toBe(models("backend/prisma/schema.prisma"));
});

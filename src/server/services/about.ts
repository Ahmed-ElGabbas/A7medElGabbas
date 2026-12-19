import "server-only";
import type { z } from "zod";
import { collection } from "@/server/collection";
import { db } from "@/server/db";
import { quickFactSchema, type aboutSchema } from "@/server/schemas/content";

/** The About text is a single row with this id. */
const id = 1;

const include = {
  quickFacts: { orderBy: [{ order: "asc" as const }, { label: "asc" as const }] },
};

/** The narrative and its quick facts, or null before the content is first saved. */
export function getAbout() {
  return db().aboutContent.findUnique({ where: { id }, include });
}

export function updateAbout(data: z.output<typeof aboutSchema>) {
  return db().aboutContent.upsert({
    where: { id },
    create: { id, ...data },
    update: data,
    include,
  });
}

export async function listQuickFacts() {
  return { items: await db().quickFact.findMany(include.quickFacts) };
}

export const quickFacts = collection({
  model: "quickFact",
  label: "Quick fact",
  schema: quickFactSchema,
  list: listQuickFacts,
  defaults: { aboutId: id },
});

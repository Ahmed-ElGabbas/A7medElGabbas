import "server-only";
import { collection } from "@/server/collection";
import { db } from "@/server/db";
import { notFound } from "@/server/errors";
import { statSchema } from "@/server/schemas/content";

export async function listStats() {
  return { items: await db().stat.findMany({ orderBy: [{ order: "asc" }, { label: "asc" }] }) };
}

export async function getStat(id: string) {
  const row = await db().stat.findUnique({ where: { id } });
  if (!row) throw notFound(`Stat "${id}" not found`);
  return row;
}

export const stats = collection({
  model: "stat",
  label: "Stat",
  schema: statSchema,
  list: listStats,
});

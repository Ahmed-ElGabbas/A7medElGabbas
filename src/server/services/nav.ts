import "server-only";
import { collection } from "@/server/collection";
import { db } from "@/server/db";
import { notFound } from "@/server/errors";
import { navItemSchema } from "@/server/schemas/content";

export async function listNavItems() {
  return { items: await db().navItem.findMany({ orderBy: [{ order: "asc" }, { label: "asc" }] }) };
}

export async function getNavItem(id: string) {
  const row = await db().navItem.findUnique({ where: { id } });
  if (!row) throw notFound(`Nav item "${id}" not found`);
  return row;
}

export const navItems = collection({
  model: "navItem",
  label: "Nav item",
  schema: navItemSchema,
  list: listNavItems,
});

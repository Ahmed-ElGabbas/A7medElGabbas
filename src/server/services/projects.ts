import "server-only";
import { collection } from "@/server/collection";
import { db } from "@/server/db";
import { notFound } from "@/server/errors";
import { projectSchema } from "@/server/schemas/content";

export async function listProjects() {
  return { items: await db().project.findMany({ orderBy: [{ order: "asc" }, { title: "asc" }] }) };
}

/** The categories in use. The field is free text, so the list grows by itself. */
export async function listProjectCategories() {
  const rows = await db().project.findMany({
    select: { category: true },
    distinct: ["category"],
    orderBy: { category: "asc" },
  });
  return { categories: rows.map((row) => row.category) };
}

export async function getProject(id: string) {
  const row = await db().project.findUnique({ where: { id } });
  if (!row) throw notFound(`Project "${id}" not found`);
  return row;
}

export const projects = collection({
  model: "project",
  label: "Project",
  schema: projectSchema,
  list: listProjects,
});

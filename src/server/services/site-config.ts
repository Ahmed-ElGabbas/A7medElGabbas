import "server-only";
import type { z } from "zod";
import { db } from "@/server/db";
import { badRequest, notFound } from "@/server/errors";
import type {
  sectionMetaSchema,
  siteConfigSchema,
  socialLinksSchema,
} from "@/server/schemas/content";

/** The site config and the social links are single rows, both with this id. */
const id = 1;

export async function getSiteConfig() {
  const [config, links] = await Promise.all([
    db().siteConfig.findUnique({ where: { id } }),
    db().socialLinks.findUnique({ where: { id } }),
  ]);
  return { config, links };
}

export function updateSiteConfig(data: z.output<typeof siteConfigSchema>) {
  return db().siteConfig.upsert({ where: { id }, create: { id, ...data }, update: data });
}

export function updateSocialLinks(data: z.output<typeof socialLinksSchema>) {
  return db().socialLinks.upsert({ where: { id }, create: { id, ...data }, update: data });
}

export async function listSectionMeta() {
  return { items: await db().sectionMeta.findMany({ orderBy: [{ order: "asc" }, { key: "asc" }] }) };
}

export async function getSectionMeta(key: string) {
  const row = await db().sectionMeta.findUnique({ where: { key } });
  if (!row) throw notFound(`Section "${key}" not found`);
  return row;
}

/** Changes the given fields of a heading, or creates it when it has no row yet. */
export async function saveSectionMeta(key: string, input: z.output<typeof sectionMetaSchema>) {
  const { index, label, title, subtitle, order } = input;
  const data = { index, label, title, subtitle, order };

  if (await db().sectionMeta.findUnique({ where: { key } })) {
    return db().sectionMeta.update({ where: { key }, data });
  }
  if (!title) throw badRequest("title must be longer than or equal to 1 characters");
  if (key.length > 64) throw badRequest("key must be shorter than or equal to 64 characters");
  return db().sectionMeta.create({ data: { ...data, key, title, order: order ?? 0 } });
}

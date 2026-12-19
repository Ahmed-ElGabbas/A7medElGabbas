import "server-only";
import type { z } from "zod";
import { collection } from "@/server/collection";
import { db } from "@/server/db";
import { notFound } from "@/server/errors";
import {
  skillCategorySchema,
  skillSchema,
  tickerSkillSchema,
  type quoteSchema,
  type spotlightSchema,
} from "@/server/schemas/content";

/** The quote is a single row with this id. */
const QUOTE_ID = 1;

/** Everything the Skills section renders, in one response. */
export async function getSkills() {
  const [categories, philosophyQuote, ticker] = await Promise.all([
    db().skillCategory.findMany({
      orderBy: [{ order: "asc" }, { title: "asc" }],
      include: {
        skills: { orderBy: [{ order: "asc" }, { name: "asc" }] },
        spotlight: true,
      },
    }),
    db().philosophyQuote.findUnique({ where: { id: QUOTE_ID } }),
    listTickerSkills(),
  ]);
  return { categories, philosophyQuote, tickerSkills: ticker.items };
}

export async function listTickerSkills() {
  return {
    items: await db().tickerSkill.findMany({ orderBy: [{ order: "asc" }, { label: "asc" }] }),
  };
}

async function findCategory(id: string) {
  const row = await db().skillCategory.findUnique({ where: { id } });
  if (!row) throw notFound(`Skill category "${id}" not found`);
  return row;
}

/** Deleting a category also deletes its skills and spotlight (see the schema). */
export const skillCategories = collection({
  model: "skillCategory",
  label: "Skill category",
  schema: skillCategorySchema,
  list: getSkills,
  idParam: "categoryId",
});

export const skills = collection({
  model: "skill",
  label: "Skill",
  schema: skillSchema,
  list: getSkills,
  parent: { param: "categoryId", find: findCategory },
});

export const tickerSkills = collection({
  model: "tickerSkill",
  label: "Ticker skill",
  schema: tickerSkillSchema,
  list: getSkills,
});

export async function saveSpotlight(categoryId: string, data: z.output<typeof spotlightSchema>) {
  await findCategory(categoryId);
  return db().skillSpotlight.upsert({
    where: { categoryId },
    create: { categoryId, ...data },
    update: data,
  });
}

export function saveQuote(data: z.output<typeof quoteSchema>) {
  return db().philosophyQuote.upsert({
    where: { id: QUOTE_ID },
    create: { id: QUOTE_ID, ...data, quote: data.quote ?? "" },
    update: data,
  });
}

import "server-only";
import type { z } from "zod";
import { collection } from "@/server/collection";
import { db } from "@/server/db";
import {
  educationSchema,
  experienceSchema,
  type futureGoalsSchema,
} from "@/server/schemas/content";

/** The goals panel is a single row with this id. */
const GOALS_ID = 1;

/** The timeline, the education list and the goals panel, in one response. */
export async function getExperience() {
  const [experiences, education, futureGoals] = await Promise.all([
    db().experience.findMany({ orderBy: [{ order: "asc" }, { period: "asc" }] }),
    db().education.findMany({ orderBy: [{ order: "asc" }, { period: "asc" }] }),
    db().futureGoals.findUnique({ where: { id: GOALS_ID } }),
  ]);
  return { experiences, education, futureGoals };
}

export const experiences = collection({
  model: "experience",
  label: "Experience",
  schema: experienceSchema,
  list: getExperience,
});

export const education = collection({
  model: "education",
  label: "Education",
  schema: educationSchema,
  list: getExperience,
});

export function saveFutureGoals(data: z.output<typeof futureGoalsSchema>) {
  return db().futureGoals.upsert({
    where: { id: GOALS_ID },
    create: { id: GOALS_ID, ...data, title: data.title ?? "" },
    update: data,
  });
}

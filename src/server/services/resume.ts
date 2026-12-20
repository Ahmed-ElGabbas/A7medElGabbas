import "server-only";
import type { z } from "zod";
import { collection } from "@/server/collection";
import { db } from "@/server/db";
import { notFound } from "@/server/errors";
import { resumeItemSchema, type resumeProfileSchema } from "@/server/schemas/content";
import {
  isResumeSection,
  RESUME_SECTIONS,
  resumeFromPortfolio,
  type PortfolioSource,
} from "@/lib/resume";
import { getAbout } from "@/server/services/about";
import { listCertificates } from "@/server/services/certificates";
import { getExperience } from "@/server/services/experience";
import { listProjects } from "@/server/services/projects";
import { getSiteConfig } from "@/server/services/site-config";
import { getSkills } from "@/server/services/skills";

/** The profile is a single row with this id. */
const PROFILE_ID = 1;

const itemOrder = [{ section: "asc" as const }, { order: "asc" as const }, { title: "asc" as const }];

/** Everything, hidden items included: what the admin edits. */
export async function getResumeEditor() {
  const [profile, items] = await Promise.all([
    db().resumeProfile.findUnique({ where: { id: PROFILE_ID } }),
    db().resumeItem.findMany({ orderBy: itemOrder }),
  ]);
  return { profile, items };
}

export function saveResumeProfile(data: z.output<typeof resumeProfileSchema>) {
  return db().resumeProfile.upsert({
    where: { id: PROFILE_ID },
    create: { ...data, id: PROFILE_ID, sections: data.sections ?? {} },
    update: data,
  });
}

export const resumeItems = collection({
  model: "resumeItem",
  label: "Resume entry",
  schema: resumeItemSchema,
  list: getResumeEditor,
  parent: {
    param: "section",
    find: async (section) => {
      if (!isResumeSection(section)) throw notFound(`Resume section "${section}" not found`);
    },
  },
});

/** The portfolio sections, straight from the database. */
export async function readPortfolio(): Promise<PortfolioSource> {
  const [{ config, links }, about, skills, { experiences, education }, projects, certificates] =
    await Promise.all([
      getSiteConfig(),
      getAbout(),
      getSkills(),
      getExperience(),
      listProjects(),
      listCertificates(),
    ]);
  return {
    site: config ?? { name: "" },
    links: links ?? {},
    about,
    education,
    skillCategories: skills.categories,
    experiences,
    projects: projects.items,
    certificates: certificates.items,
  };
}

/**
 * Copies the portfolio into the resume, once per section: a section that has
 * entries already is left alone, and so is every profile field that is filled.
 */
export async function importFromPortfolio() {
  const { profile, items } = resumeFromPortfolio(await readPortfolio());
  const [current, counts] = await Promise.all([
    db().resumeProfile.findUnique({ where: { id: PROFILE_ID } }),
    db().resumeItem.groupBy({ by: ["section"], _count: true }),
  ]);
  const filled = new Set(counts.map((row) => row.section));
  const added = RESUME_SECTIONS.filter((section) => !filled.has(section)).flatMap((section) =>
    items.filter((row) => row.section === section).map((row, order) => ({ ...row, order })),
  );

  // Text fields the owner has left blank are filled; switches and settings stay.
  const blanks = current
    ? Object.fromEntries(
        (["name", "headline", "summary", "email", "phone", "location", "website", "github", "linkedin", "pdfUrl"] as const)
          .filter((key) => !current[key] && profile[key])
          .map((key) => [key, profile[key]]),
      )
    : null;

  await db().$transaction([
    current
      ? db().resumeProfile.update({ where: { id: PROFILE_ID }, data: blanks ?? {} })
      : db().resumeProfile.create({ data: { id: PROFILE_ID, ...profile, sections: {} } }),
    db().resumeItem.createMany({ data: added }),
  ]);

  const imported = Object.fromEntries(
    RESUME_SECTIONS.map((section) => [section, added.filter((row) => row.section === section).length]),
  );
  return { ...(await getResumeEditor()), imported };
}

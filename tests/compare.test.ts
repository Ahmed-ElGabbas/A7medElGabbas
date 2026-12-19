import { expect, it } from "vitest";
import { getAbout } from "@/server/services/about";
import {
  listCertificateCategories,
  listCertificates,
  listCertificateStats,
} from "@/server/services/certificates";
import { getExperience } from "@/server/services/experience";
import { listNavItems } from "@/server/services/nav";
import { listProjectCategories, listProjects } from "@/server/services/projects";
import { getSiteConfig, listSectionMeta } from "@/server/services/site-config";
import { getSkills } from "@/server/services/skills";
import { listStats } from "@/server/services/stats";

/**
 * Compares this app's answers with a running NestJS API on the same database.
 * Needs DATABASE_URL and COMPARE_API (its address), so it is skipped by default.
 * Deleted together with the NestJS project.
 */
const API = process.env.COMPARE_API;

const reads: [path: string, read: () => unknown][] = [
  ["/site-config", getSiteConfig],
  ["/section-meta", listSectionMeta],
  ["/nav-items", listNavItems],
  ["/stats", listStats],
  ["/about", getAbout],
  ["/skills", getSkills],
  ["/experience", getExperience],
  ["/projects", listProjects],
  ["/projects/categories", listProjectCategories],
  ["/certificates", listCertificates],
  ["/certificates/categories", listCertificateCategories],
  ["/certificates/stats", listCertificateStats],
];

it.skipIf(!API).each(reads)("%s matches NestJS", async (path, read) => {
  const response = await fetch(`${API}${path}`);
  expect(response.status).toBe(200);
  // NestJS sends an empty body where a service returns null.
  const expected = JSON.parse((await response.text()) || "null");
  expect(JSON.parse(JSON.stringify(await read()))).toEqual(expected);
});

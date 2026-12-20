import "server-only";
import { cache } from "react";
import type { ProjectStatus } from "@/lib/admin-api";
import { distinctTech, periodStart, projectType, techDistribution, yearsBetween } from "@/config/dashboard";
import { db } from "@/server/db";

const readProjects = cache(() =>
  db().project.findMany({
    select: {
      id: true, title: true, category: true, technologies: true, status: true, githubUrl: true,
      updatedAt: true,
    },
    orderBy: { updatedAt: "desc" },
  }),
);

const readSkills = cache(async () =>
  (await db().skill.findMany({ select: { name: true } })).map((skill) => skill.name),
);

function tally(names: string[]) {
  const counts = new Map<string, number>();
  for (const name of names) counts.set(name, (counts.get(name) ?? 0) + 1);
  return [...counts].map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}

export async function getProjectNumbers() {
  const projects = await readProjects();
  const deployed = projects.filter((project) => project.status === "DEPLOYED").length;
  const completed = projects.filter((project) => project.status === "COMPLETED").length;
  const inProgress = projects.length - deployed - completed;
  return {
    total: projects.length,
    deployed,
    finished: deployed + completed,
    // Always all three, in this order, so that each keeps its colour.
    byStatus: [
      { name: "DEPLOYED", value: deployed },
      { name: "COMPLETED", value: completed },
      { name: "IN_PROGRESS", value: inProgress },
    ] satisfies { name: ProjectStatus; value: number }[],
    byType: tally(projects.map((project) => projectType(project.category))),
  };
}

export async function getLatestProjects(take = 8) {
  return (await readProjects()).slice(0, take).map(({ id, title, category, status, updatedAt }) => ({
    id,
    title,
    category,
    status,
    updatedAt: updatedAt.toISOString(),
  }));
}

/** The status of the project a repository belongs to, by its GitHub link. */
export async function getStatusByRepo(): Promise<Record<string, ProjectStatus>> {
  return Object.fromEntries(
    (await readProjects()).flatMap(({ githubUrl, status }) => {
      const repo = /^https:\/\/github\.com\/([^/]+\/[^/?#]+)/i.exec(githubUrl ?? "")?.[1];
      return repo ? [[repo.replace(/\.git$/, "").toLowerCase(), status]] : [];
    }),
  );
}

/** Years since the earliest role began, or null when no role has a readable date. */
export async function getExperienceNumbers() {
  const [experiences, skills] = await Promise.all([
    db().experience.findMany({ select: { period: true } }),
    readSkills(),
  ]);
  const starts = experiences.flatMap(({ period }) => periodStart(period)?.getTime() ?? []);
  if (starts.length === 0) return null;
  const first = new Date(Math.min(...starts));
  return {
    years: yearsBetween(first, new Date()),
    since: first.getUTCFullYear(),
    technologies: distinctTech(skills).size,
  };
}

export async function getTechStack() {
  const [projects, skills] = await Promise.all([readProjects(), readSkills()]);
  return techDistribution([...skills, ...projects.flatMap((project) => project.technologies)]);
}

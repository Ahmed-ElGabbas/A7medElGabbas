import "server-only";
import type { AdminActivityEntry, AdminActivityKind, AdminSearchResult } from "@/lib/admin-api";
import { db } from "@/server/db";

/** Search hits shown per kind, so that a short term cannot flood the list. */
const SEARCH_LIMIT = 8;

/** The counters, the unread badge and the latest edits, for every admin page. */
export async function getOverview(activityLimit = 10) {
  const [counts, total, unread, activity] = await Promise.all([
    countContent(),
    db().contactSubmission.count(),
    db().contactSubmission.count({ where: { read: false } }),
    recentActivity(Math.min(50, Math.max(1, activityLimit))),
  ]);
  return { counts, contact: { total, unread }, activity, generatedAt: new Date().toISOString() };
}

async function countContent() {
  const counters = {
    projects: db().project.count(),
    certificates: db().certificate.count(),
    skills: db().skill.count(),
    skillCategories: db().skillCategory.count(),
    experiences: db().experience.count(),
    education: db().education.count(),
    navItems: db().navItem.count(),
    heroStats: db().stat.count(),
    quickFacts: db().quickFact.count(),
    tickerSkills: db().tickerSkill.count(),
    certificateStats: db().certificateStat.count(),
    issuingOrganizations: db().issuingOrganization.count(),
    mediaAssets: db().mediaAsset.count(),
  };
  return resolveAll(counters);
}

/**
 * The latest edits across all content, newest first. Each table gives its own
 * newest `take` rows, so nothing that belongs in the merged list can be missed.
 */
async function recentActivity(take: number): Promise<AdminActivityEntry[]> {
  const newest = { orderBy: { updatedAt: "desc" as const }, take };
  const row = { id: true, updatedAt: true } as const;

  /** `href` opens the row itself when it ends in "id=", or just its page. */
  const feed = async <T extends { id: string | number; updatedAt: Date }>(
    kind: AdminActivityKind,
    section: string,
    href: string,
    rows: Promise<T[]>,
    title: (row: T) => string,
  ): Promise<AdminActivityEntry[]> =>
    (await rows).map((item) => ({
      kind,
      id: `${kind}:${item.id}`,
      title: title(item),
      section,
      href: href.endsWith("id=") ? href + encodeURIComponent(item.id) : href,
      updatedAt: item.updatedAt.toISOString(),
    }));

  const lists = await Promise.all([
    feed("project", "Projects", "/admin/projects?id=",
      db().project.findMany({ ...newest, select: { ...row, title: true } }), (r) => r.title),
    feed("certificate", "Certificates", "/admin/certificates?id=",
      db().certificate.findMany({ ...newest, select: { ...row, title: true } }), (r) => r.title),
    feed("certificate-stat", "Certificates", "/admin/certificates?id=",
      db().certificateStat.findMany({ ...newest, select: { ...row, label: true } }), (r) => r.label),
    feed("issuing-organization", "Certificates", "/admin/certificates?id=",
      db().issuingOrganization.findMany({ ...newest, select: { ...row, name: true } }), (r) => r.name),
    feed("skill-category", "Skills", "/admin/skills?id=",
      db().skillCategory.findMany({ ...newest, select: { ...row, title: true } }), (r) => r.title),
    feed("skill", "Skills", "/admin/skills?id=",
      db().skill.findMany({ ...newest, select: { ...row, name: true } }), (r) => r.name),
    feed("skill-spotlight", "Skills", "/admin/skills?id=",
      db().skillSpotlight.findMany({ ...newest, select: { ...row, summary: true } }),
      (r) => shorten(r.summary) || "Spotlight"),
    feed("ticker-skill", "Skills", "/admin/skills?id=",
      db().tickerSkill.findMany({ ...newest, select: { ...row, label: true } }), (r) => r.label),
    feed("experience", "Experience", "/admin/experience?id=",
      db().experience.findMany({ ...newest, select: { ...row, role: true, company: true } }),
      (r) => `${r.role} · ${r.company}`),
    feed("education", "Experience", "/admin/experience?id=",
      db().education.findMany({ ...newest, select: { ...row, degree: true, institution: true } }),
      (r) => `${r.degree} · ${r.institution}`),
    feed("quick-fact", "About", "/admin/about?id=",
      db().quickFact.findMany({ ...newest, select: { ...row, label: true } }), (r) => r.label),
    feed("nav-item", "Navigation", "/admin/site-config?tab=nav&id=",
      db().navItem.findMany({ ...newest, select: { ...row, label: true } }), (r) => r.label),
    feed("stat", "Hero & stats", "/admin/hero?id=",
      db().stat.findMany({ ...newest, select: { ...row, label: true } }), (r) => r.label),
    feed("site-config", "Site config", "/admin/site-config",
      db().siteConfig.findMany({ ...newest, select: { ...row, name: true } }), (r) => r.name),
    feed("social-links", "Site config", "/admin/site-config",
      db().socialLinks.findMany({ ...newest, select: { ...row, email: true } }),
      (r) => r.email ?? "Social links"),
    feed("about", "About", "/admin/about",
      db().aboutContent.findMany({ ...newest, select: { ...row, narrativeTitle: true } }),
      (r) => shorten(r.narrativeTitle) || "About narrative"),
    feed("philosophy-quote", "Skills", "/admin/skills",
      db().philosophyQuote.findMany({ ...newest, select: { ...row, quote: true } }),
      (r) => shorten(r.quote)),
    feed("future-goals", "Experience", "/admin/experience",
      db().futureGoals.findMany({ ...newest, select: { ...row, title: true } }), (r) => r.title),
  ]);

  return lists
    .flat()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, take);
}

/** Finds projects, certificates and messages for the search box. */
export async function search(q: string) {
  const contains = { contains: q, mode: "insensitive" as const };
  const [projects, certificates, submissions] = await Promise.all([
    db().project.findMany({
      where: { title: contains },
      select: { id: true, title: true, category: true },
      orderBy: { title: "asc" },
      take: SEARCH_LIMIT,
    }),
    db().certificate.findMany({
      where: { OR: [{ title: contains }, { issuer: contains }] },
      select: { id: true, title: true, issuer: true },
      orderBy: { title: "asc" },
      take: SEARCH_LIMIT,
    }),
    db().contactSubmission.findMany({
      where: { OR: [{ name: contains }, { email: contains }, { subject: contains }] },
      select: { id: true, name: true, subject: true, read: true },
      orderBy: { createdAt: "desc" },
      take: SEARCH_LIMIT,
    }),
  ]);

  const results: AdminSearchResult[] = [
    ...projects.map(({ id, title, category }) => ({
      kind: "project" as const,
      id,
      title,
      subtitle: category,
      href: `/admin/projects?id=${encodeURIComponent(id)}`,
    })),
    ...certificates.map(({ id, title, issuer }) => ({
      kind: "certificate" as const,
      id,
      title,
      subtitle: issuer,
      href: `/admin/certificates?id=${encodeURIComponent(id)}`,
    })),
    ...submissions.map(({ id, name, subject, read }) => ({
      kind: "submission" as const,
      id,
      title: name,
      subtitle: subject.trim() || `No subject · ${read ? "read" : "unread"}`,
      href: `/admin/contact?submission=${encodeURIComponent(id)}`,
    })),
  ];
  return { query: q, results };
}

/**
 * All content, as a backup file. It leaves out admin accounts (password hashes)
 * and contact messages (visitors' personal details) on purpose.
 */
export async function exportContent() {
  const ordered = { orderBy: { order: "asc" as const } };
  const data = await resolveAll({
    siteConfig: db().siteConfig.findMany(),
    socialLinks: db().socialLinks.findMany(),
    sectionMeta: db().sectionMeta.findMany(ordered),
    navItems: db().navItem.findMany(ordered),
    stats: db().stat.findMany(ordered),
    aboutContent: db().aboutContent.findMany(),
    quickFacts: db().quickFact.findMany(ordered),
    skillCategories: db().skillCategory.findMany(ordered),
    skills: db().skill.findMany(ordered),
    skillSpotlights: db().skillSpotlight.findMany(),
    philosophyQuote: db().philosophyQuote.findMany(),
    tickerSkills: db().tickerSkill.findMany(ordered),
    experiences: db().experience.findMany(ordered),
    education: db().education.findMany(ordered),
    futureGoals: db().futureGoals.findMany(),
    projects: db().project.findMany(ordered),
    certificates: db().certificate.findMany(ordered),
    certificateStats: db().certificateStat.findMany(ordered),
    issuingOrganizations: db().issuingOrganization.findMany(ordered),
    mediaAssets: db().mediaAsset.findMany({ orderBy: { createdAt: "asc" } }),
    dashboardMetrics: db().dashboardMetrics.findMany(),
    resumeProfile: db().resumeProfile.findMany(),
    resumeItems: db().resumeItem.findMany({ orderBy: [{ section: "asc" }, { order: "asc" }] }),
  });
  return { version: 1, generatedAt: new Date().toISOString(), data };
}

/** Waits for every value of an object of queries. */
async function resolveAll<T extends Record<string, PromiseLike<unknown>>>(queries: T) {
  const keys = Object.keys(queries);
  const values = await Promise.all(Object.values(queries));
  return Object.fromEntries(keys.map((key, index) => [key, values[index]])) as {
    [K in keyof T]: Awaited<T[K]>;
  };
}

function shorten(value: string | null): string {
  const text = value?.trim().replace(/\s+/g, " ") ?? "";
  return text.length > 80 ? `${text.slice(0, 79)}…` : text;
}

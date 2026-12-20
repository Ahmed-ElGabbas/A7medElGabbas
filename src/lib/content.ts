/**
 * Server-side content loading for the public site.
 *
 * Every loader reads the database and falls back to src/data/portfolio.ts when
 * it cannot, so the site still renders during an outage or in a fresh clone with
 * no database.
 */
import { cache } from "react";
import { connection } from "next/server";
import { IMAGES } from "@/config/images";
import { safeTimeZone, slugify } from "@/lib/ui-text";
import {
  personalInfo,
  socialLinks,
  navItems,
  stats as staticStats,
  aboutData,
  skillCategories as staticSkillCategories,
  skillSpotlights as staticSkillSpotlights,
  philosophyQuote as staticPhilosophyQuote,
  tickerSkills as staticTickerSkills,
  experiences as staticExperiences,
  education as staticEducation,
  futureGoals as staticFutureGoals,
  projects as staticProjectsRaw,
  certificates as staticCertificatesRaw,
  certificateStats,
  type Certificate,
} from "@/data/portfolio";
import type { ProjectStatus } from "@/lib/admin-api";

import { getAbout } from "@/server/services/about";
import {
  listCertificateCategories,
  listCertificates,
  listCertificateStats,
} from "@/server/services/certificates";
import { getExperience } from "@/server/services/experience";
import { listNavItems } from "@/server/services/nav";
import { listProjects } from "@/server/services/projects";
import { getSiteConfig, listSectionMeta } from "@/server/services/site-config";
import { getSkills } from "@/server/services/skills";
import { listStats } from "@/server/services/stats";
import { getResumeEditor } from "@/server/services/resume";
import {
  isResumeSection,
  RESUME_SECTIONS,
  resumeFromPortfolio,
  sectionSetting,
  type ResumeItemData,
  type ResumeProfileData,
  type ResumeSectionKey,
} from "@/lib/resume";

/** Logged once per kind of content so a persistent outage does not flood logs. */
const warned = new Set<string>();

/** Reads live content, or returns the static copy when the database cannot answer. */
async function readContent<T>(name: string, read: () => Promise<T>, fallback: T): Promise<T> {
  // Keeps every page that shows content rendered per request. Without it Next.js
  // would freeze the sitemap, robots.txt and the share image at build time.
  await connection();

  try {
    return await read();
  } catch (error) {
    if (!warned.has(name) && process.env.NODE_ENV !== "test") {
      warned.add(name);
      console.warn(
        `[content] ${name} unavailable, using static fallback (${
          error instanceof Error ? error.message : "unknown error"
        })`,
      );
    }
    return fallback;
  }
}

/* ------------------------------ types ---------------------------------- */

export interface Stat {
  id: string;
  value: string;
  label: string;
}

export interface QuickFact {
  id: string;
  label: string;
  value: string;
  detail: string | null;
  icon: string | null;
}

export interface AboutContent {
  sectionSubtitle: string | null;
  narrativeTitle: string | null;
  paragraphs: string[];
  highlights: string[];
  academicFocusTitle: string | null;
  academicFocusDescription: string | null;
  quickFacts: QuickFact[];
}

export interface Skill {
  id: string;
  name: string;
}

export interface SkillSpotlight {
  id: string;
  summary: string | null;
  patterns: string[];
  primaryProject: string | null;
}

export interface SkillCategory {
  id: string;
  title: string;
  icon: string | null;
  skills: Skill[];
  spotlight: SkillSpotlight | null;
}

export interface PhilosophyQuote {
  id: number;
  quote: string;
  author: string | null;
}

export interface TickerSkill {
  id: string;
  label: string;
}

export interface Experience {
  id: string;
  role: string;
  company: string;
  period: string;
  description: string;
  technologies: string[];
}

export interface Education {
  id: string;
  degree: string;
  institution: string;
  period: string;
  description: string | null;
  gpa: string | null;
  courses: string[];
}

export interface FutureGoals {
  id: number;
  title: string;
  description: string | null;
  items: string[];
}

export interface SectionMeta {
  id: number;
  key: string;
  index: string | null;
  label: string | null;
  title: string;
  subtitle: string | null;
}

/**
 * A project row as the API returns it. `id`/`createdAt`/`updatedAt`/`order` are
 * added by the backend; the rest mirror src/data/portfolio.ts.
 *
 * `category` is free text.
 */
export interface Project {
  id: string;
  title: string;
  description: string;
  /** One short result, e.g. "1,200+ registered users". */
  highlight?: string | null;
  technologies: string[];
  category: string;
  featured: boolean;
  status: ProjectStatus;
  /** Optional on the DB row; the static fallback has none. */
  imageUrl?: string | null;
  githubUrl?: string | null;
  demoUrl?: string | null;
  /** The write-up and extra screenshots for the project's own page. */
  body?: string | null;
  gallery?: string[];
}

/**
 * A project plus the URL segment of its page.
 *
 * ponytail: the slug is made from the title instead of being stored, so
 * renaming a project changes its address and two projects with the same title
 * share one (the first wins). Add a slug column if either ever matters.
 */
export interface ProjectWithSlug extends Project {
  slug: string;
}

export function withSlugs(projects: Project[]): ProjectWithSlug[] {
  return projects.map((project) => ({ ...project, slug: slugify(project.title) }));
}

/**
 * A certificate row plus the `categoryLabel` the API resolves from the enum.
 * `credentialUrl`, `previewImage`, and `file` are optional on the DB row.
 */
export interface CertificateItem extends Omit<Certificate, "category"> {
  /** The enum value, e.g. "WEB_FRONTEND"; the filter tabs match on it. */
  category: string;
  categoryLabel: string;
}

export interface CategoryOption {
  value: string;
  label: string;
}

export interface CertificateStat {
  id: string;
  value: string;
  label: string;
  desc: string | null;
}

/**
 * A SectionHeading with every field guaranteed present.
 *
 * `index` and `label` are nullable in the DB because the admin can clear them,
 * but the heading component is typed as required. Defaults live here rather than
 * at each call site so an admin who blanks a field degrades to a plain heading
 * instead of crashing the section.
 */
export interface ResolvedSectionMeta extends SectionMeta {
  index: string;
  label: string;
}

/**
 * SiteConfig as the frontend sees it. Note `resumeUrl` on the DB row maps to
 * `resumePath` in src/data/portfolio.ts, so the DB shape is kept and translated
 * rather than silently renaming what the admin edits.
 */
export interface SiteConfig {
  name: string;
  firstName: string | null;
  lastName: string | null;
  title: string;
  metaDescription: string;
  url: string | null;
  headline: string | null;
  /** Never blank: without an address of its own the row uses src/config/images.ts. */
  photoUrl: string;
  iconUrl: string;
  resumeUrl: string | null;
  location: string | null;
  status: string | null;
  statusSubtext: string | null;
  roles: string[];
  /** Theme a first-time visitor gets. */
  defaultTheme: "light" | "dark";
  /** IANA zone of the navbar clock; always one Intl accepts. */
  timeZone: string;
  /** The admin's label overrides; see src/lib/ui-text.ts. */
  uiText: Record<string, string>;
}

export interface SocialLinks {
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  twitter: string;
  facebook: string;
}

/* --------------------------- static fallbacks --------------------------- */

/** personalInfo translated into the DB column names the API returns. */
function toStaticSite(): SiteConfig {
  return {
    name: personalInfo.name,
    firstName: personalInfo.firstName,
    lastName: personalInfo.lastName,
    title: personalInfo.title,
    metaDescription: personalInfo.metaDescription,
    url: personalInfo.url,
    headline: personalInfo.headline,
    photoUrl: IMAGES.photo.src,
    iconUrl: IMAGES.icon.src,
    resumeUrl: personalInfo.resumePath,
    location: personalInfo.location,
    status: personalInfo.status,
    statusSubtext: personalInfo.statusSubtext,
    roles: personalInfo.roles,
    defaultTheme: "light",
    timeZone: "Africa/Cairo",
    uiText: {},
  };
}

const staticQuickFacts: QuickFact[] = aboutData.quickFacts.map((fact, index) => ({
  id: `static-quick-fact-${index}`,
  label: fact.label,
  value: fact.value,
  detail: fact.detail ?? null,
  // Matches the icons the old positional array produced, in the same order.
  icon: ["graduation", "location", "sparkles", "terminal"][index] ?? null,
}));

const staticAbout: AboutContent = {
  sectionSubtitle: aboutData.sectionSubtitle,
  narrativeTitle: aboutData.narrativeTitle,
  paragraphs: aboutData.paragraphs,
  highlights: aboutData.highlights,
  academicFocusTitle: aboutData.academicFocus.title,
  academicFocusDescription: aboutData.academicFocus.description,
  quickFacts: staticQuickFacts,
};

const staticSkills: SkillCategory[] = staticSkillCategories.map(
  (category, categoryIndex) => {
    const spotlight = staticSkillSpotlights[category.title];
    return {
      id: `static-category-${categoryIndex}`,
      title: category.title,
      icon: category.icon ?? null,
      skills: category.skills.map((name, skillIndex) => ({
        id: `static-skill-${categoryIndex}-${skillIndex}`,
        name,
      })),
      spotlight: spotlight
        ? {
            id: `static-spotlight-${categoryIndex}`,
            summary: spotlight.summary,
            patterns: spotlight.patterns,
            primaryProject: spotlight.primaryProject,
          }
        : null,
    };
  },
);

/**
 * Static project rows, given the synthetic ids the API would have assigned.
 * They are finished work, as in prisma/seed.ts.
 */
const staticProjects: Project[] = staticProjectsRaw.map((project, index) => ({
  id: `static-project-${index}`,
  status: "COMPLETED",
  ...project,
}));

/** The static rows hold the label, so the enum value is looked up from it. */
const staticCertificates: CertificateItem[] = staticCertificatesRaw.map((cert) => ({
  ...cert,
  category:
    listCertificateCategories().categories.find(({ label }) => label === cert.category)?.value ??
    cert.category,
  categoryLabel: cert.category,
}));

const staticCertificateStats: CertificateStat[] = certificateStats.map((stat, index) => ({
  id: `static-cert-stat-${index}`,
  ...stat,
}));

/** The six headings currently hardcoded in the section components. */
const STATIC_SECTION_META: ResolvedSectionMeta[] = [
  {
    id: 1,
    key: "about",
    index: "01",
    label: "PROFILE",
    title: "About Me",
    subtitle: aboutData.sectionSubtitle,
  },
  {
    id: 2,
    key: "skills",
    index: "02",
    label: "EXPERTISE",
    title: "Technical Stack",
    subtitle:
      "Tools, languages, and frameworks I leverage to engineer performant, reliable software.",
  },
  {
    id: 3,
    key: "experience",
    index: "03",
    label: "CAREER",
    title: "Experience & Education",
    subtitle:
      "Chronological track of engineering projects, specialized development tracks, and academic foundations.",
  },
  {
    id: 4,
    key: "projects",
    index: "04",
    label: "PORTFOLIO",
    title: "Featured Projects",
    subtitle:
      "A curated showcase of cross-platform mobile apps, reactive web platforms, and robust APIs.",
  },
  {
    id: 5,
    key: "certificates",
    index: "05",
    label: "CREDENTIALS",
    title: "Licenses & Certifications",
    subtitle:
      "Verified technical credentials, specialized engineering tracks, and algorithmic problem-solving qualifications.",
  },
  {
    id: 6,
    key: "contact",
    index: "06",
    label: "CONNECT",
    title: "Let's Build Together",
    subtitle:
      "Have a project in mind, an opportunity to discuss, or just want to say hello? My inbox is always open.",
  },
];

/* ------------------------------- loaders -------------------------------- */

/**
 * Read by the layout, the metadata, the page and the share image, so one request
 * shares one query. The label overrides are stored as JSON, hence the cast.
 */
const loadSiteConfig = cache(() =>
  readContent<{ config: Partial<SiteConfig> | null; links: SocialLinks | null }>(
    "site config",
    async () => {
      const { config, links } = await getSiteConfig();
      return {
        config: config as Partial<SiteConfig> | null,
        links: links && {
          email: links.email ?? "",
          phone: links.phone ?? "",
          github: links.github ?? "",
          linkedin: links.linkedin ?? "",
          twitter: links.twitter ?? "",
          facebook: links.facebook ?? "",
        },
      };
    },
    { config: null, links: null },
  ),
);

export async function loadSite(): Promise<SiteConfig> {
  const { config } = await loadSiteConfig();
  const fallback = toStaticSite();
  if (!config) return fallback;
  return {
    ...fallback,
    ...config,
    photoUrl: config.photoUrl || fallback.photoUrl,
    iconUrl: config.iconUrl || fallback.iconUrl,
    defaultTheme: config.defaultTheme === "dark" ? "dark" : "light",
    timeZone: safeTimeZone(config.timeZone),
    uiText: config.uiText ?? {},
  };
}

export async function loadLinks(): Promise<SocialLinks> {
  const { links } = await loadSiteConfig();
  return links ?? socialLinks;
}

export async function loadNav(): Promise<Array<{ label: string; href: string }>> {
  const { items } = await readContent("navigation", listNavItems, { items: navItems });
  return items;
}

export async function loadStats(): Promise<Stat[]> {
  const { items } = await readContent<{ items: Stat[] }>("stats", listStats, {
    items: staticStats.map((s, index) => ({ id: `static-stat-${index}`, ...s })),
  });
  return items;
}

export async function loadAbout(): Promise<AboutContent> {
  return readContent<AboutContent>(
    "about",
    async () => (await getAbout()) ?? staticAbout,
    staticAbout,
  );
}

/** Three loaders below share this one query per request. */
const loadSkillsSection = cache(() =>
  readContent<{
    categories: SkillCategory[];
    philosophyQuote: PhilosophyQuote | null;
    tickerSkills: TickerSkill[];
  }>("skills", getSkills, {
    categories: staticSkills,
    philosophyQuote: { id: 1, ...staticPhilosophyQuote },
    tickerSkills: staticTickerSkills.map((label, index) => ({
      id: `static-ticker-${index}`,
      label,
    })),
  }),
);

export async function loadSkills(): Promise<SkillCategory[]> {
  return (await loadSkillsSection()).categories;
}

export async function loadPhilosophyQuote(): Promise<PhilosophyQuote | null> {
  return (await loadSkillsSection()).philosophyQuote;
}

export async function loadTickerSkills(): Promise<TickerSkill[]> {
  return (await loadSkillsSection()).tickerSkills;
}

export async function loadExperience(): Promise<{
  experiences: Experience[];
  education: Education[];
  futureGoals: FutureGoals | null;
}> {
  return readContent<{
    experiences: Experience[];
    education: Education[];
    futureGoals: FutureGoals | null;
  }>("experience", getExperience, {
    experiences: staticExperiences.map((e, index) => ({ id: `static-exp-${index}`, ...e })),
    education: staticEducation.map((e, index) => ({ id: `static-edu-${index}`, ...e })),
    futureGoals: { id: 1, ...staticFutureGoals },
  });
}

/** Shared by the page body and its metadata. */
const loadProjectRows = cache(() =>
  readContent<{ items: Project[] }>("projects", listProjects, { items: staticProjects }),
);

export async function loadProjects(): Promise<Project[]> {
  return (await loadProjectRows()).items;
}

/**
 * Database rows name the files `previewImageUrl` and `fileUrl`, while the static
 * data and the components use `previewImage` and `file`.
 */
export async function loadCertificates(): Promise<CertificateItem[]> {
  return readContent<CertificateItem[]>(
    "certificates",
    async () =>
      (await listCertificates()).items.map(
        ({ previewImageUrl, fileUrl, credentialUrl, ...cert }) => ({
          ...cert,
          credentialUrl: credentialUrl ?? undefined,
          previewImage: previewImageUrl ?? undefined,
          file: fileUrl ?? undefined,
        }),
      ),
    staticCertificates,
  );
}

/** The four-metric plaque under the certificates grid. */
export async function loadCertificateStats(): Promise<CertificateStat[]> {
  const { items } = await readContent<{ items: CertificateStat[] }>(
    "certificate stats",
    listCertificateStats,
    { items: staticCertificateStats },
  );
  return items;
}

/** The certificate category is a fixed enum, so this list needs no query. */
export async function loadCertificateCategories(): Promise<CategoryOption[]> {
  return listCertificateCategories().categories;
}

export async function loadSectionMeta(): Promise<Record<string, ResolvedSectionMeta>> {
  const { items: rows } = await readContent<{ items: SectionMeta[] }>(
    "section headings",
    listSectionMeta,
    { items: STATIC_SECTION_META },
  );

  const map: Record<string, ResolvedSectionMeta> = {};

  for (const meta of rows) {
    map[meta.key] = {
      ...meta,
      index: meta.index ?? "",
      label: meta.label ?? "",
    };
  }

  // Fill any heading the database does not have so a partially seeded database still
  // renders every section.
  for (const fallback of STATIC_SECTION_META) {
    if (!map[fallback.key]) map[fallback.key] = fallback;
  }

  return map;
}

/* -------------------------------- resume -------------------------------- */

export interface ResumeContact {
  kind: "email" | "phone" | "location" | "website" | "github" | "linkedin";
  label: string;
  href: string | null;
}

export interface ResumeEntry {
  id: string;
  title: string;
  subtitle: string | null;
  location: string | null;
  period: string | null;
  detail: string | null;
  link: string | null;
  tags: string[];
  bullets: string[];
}

export interface PublicResume {
  name: string;
  headline: string | null;
  summary: string | null;
  contacts: ResumeContact[];
  sections: { key: ResumeSectionKey; title: string; entries: ResumeEntry[] }[];
  /** The uploaded CV, when the owner chose to serve it. */
  pdfUrl: string | null;
  /** True until the owner imports or saves: the page is built from the portfolio. */
  fromPortfolio: boolean;
}

/** "github.com/name" from "https://www.github.com/name/". */
const shortLink = (url: string) => url.replace(/^[a-z]+:\/\/(www\.)?/i, "").replace(/\/$/, "");
const absolute = (url: string) => (/^[a-z]+:\/\//i.test(url) || url.startsWith("/") ? url : `https://${url}`);

/** Leaves out what the owner hid: entries, sections and contact details. */
function publicResume(
  profile: ResumeProfileData,
  items: (ResumeItemData & { id: string })[],
  siteName: string,
  fromPortfolio: boolean,
): PublicResume {
  const contacts: ResumeContact[] = [];
  const add = (kind: ResumeContact["kind"], shown: boolean, value: string | null, href: (v: string) => string | null) => {
    if (shown && value) contacts.push({ kind, label: kind === "email" || kind === "phone" || kind === "location" ? value : shortLink(value), href: href(value) });
  };
  add("email", profile.showEmail, profile.email, (v) => `mailto:${v}`);
  add("phone", profile.showPhone, profile.phone, (v) => `tel:${v.replace(/[^\d+]/g, "")}`);
  add("location", profile.showLocation, profile.location, () => null);
  add("website", profile.showWebsite, profile.website, absolute);
  add("github", profile.showGithub, profile.github, absolute);
  add("linkedin", profile.showLinkedin, profile.linkedin, absolute);

  return {
    name: profile.name || siteName,
    headline: profile.headline,
    summary: profile.summary,
    contacts,
    sections: RESUME_SECTIONS.flatMap((key) => {
      const { title, enabled } = sectionSetting(profile.sections, key);
      const entries = items
        .filter((item) => item.section === key && item.visible)
        .map(({ id, title, subtitle, location, period, detail, link, tags, bullets }) => ({
          id, title, subtitle, location, period, detail, link: link ? absolute(link) : null, tags, bullets,
        }));
      return enabled && entries.length > 0 ? [{ key, title, entries }] : [];
    }),
    pdfUrl: profile.usePdf && profile.pdfUrl ? profile.pdfUrl : null,
    fromPortfolio,
  };
}

/** The resume the portfolio would make, from the loaders (so it has their fallbacks too). */
async function resumeFromLoaders(): Promise<PublicResume> {
  const [site, links, about, skills, { experiences, education }, projects, certificates] = await Promise.all([
    loadSite(),
    loadLinks(),
    loadAbout(),
    loadSkills(),
    loadExperience(),
    loadProjects(),
    loadCertificates(),
  ]);
  const { profile, items } = resumeFromPortfolio({
    site,
    links,
    about,
    education,
    skillCategories: skills,
    experiences,
    projects,
    certificates,
  });
  return publicResume(profile, items.map((item, i) => ({ ...item, id: `portfolio-${i}` })), site.name, true);
}

/** The resume page's content. Until the owner sets it up, it is built from the portfolio. */
export const loadResume = cache(async (): Promise<PublicResume> => {
  const [site, editor] = await Promise.all([
    loadSite(),
    readContent("resume", getResumeEditor, null),
  ]);
  if (!editor || (!editor.profile && editor.items.length === 0)) return resumeFromLoaders();

  const profile: ResumeProfileData = editor.profile
    ? { ...editor.profile, sections: (editor.profile.sections ?? {}) as ResumeProfileData["sections"] }
    : { ...resumeFromPortfolio({ site: { name: "" }, links: {}, education: [], skillCategories: [], experiences: [], projects: [], certificates: [] }).profile, pdfUrl: null };
  const items = editor.items.flatMap((item) =>
    isResumeSection(item.section) ? [{ ...item, section: item.section }] : [],
  );
  return publicResume(profile, items, site.name, false);
});

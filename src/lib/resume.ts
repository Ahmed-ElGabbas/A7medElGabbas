/**
 * The resume's sections, their default titles, and the fields each one uses.
 * Shared by the public page, the admin and the API. Kept free of imports other
 * than types, so prisma/seed.ts can load it with plain Node.
 */

export const RESUME_SECTIONS = [
  "education",
  "skills",
  "experience",
  "projects",
  "achievements",
  "certifications",
  "community",
] as const;

export type ResumeSectionKey = (typeof RESUME_SECTIONS)[number];

export const isResumeSection = (value: string): value is ResumeSectionKey =>
  (RESUME_SECTIONS as readonly string[]).includes(value);

/** The item fields a section can use, besides the title. */
export type ResumeField = "subtitle" | "location" | "period" | "detail" | "link" | "tags" | "bullets";

interface SectionSpec {
  title: string;
  /** What one entry is called in the admin, e.g. "role". */
  noun: string;
  /** The title field's label. */
  titleLabel: string;
  /** The other fields it uses, with their labels in the admin. */
  fields: Partial<Record<ResumeField, string>>;
}

export const SECTION_SPECS: Record<ResumeSectionKey, SectionSpec> = {
  education: {
    title: "Education",
    noun: "school",
    titleLabel: "Degree",
    fields: { subtitle: "Institution", location: "Location", period: "Dates", detail: "Grade or note", bullets: "Details" },
  },
  skills: {
    title: "Skills",
    noun: "group",
    titleLabel: "Group",
    fields: { tags: "Skills" },
  },
  experience: {
    title: "Experience",
    noun: "role",
    titleLabel: "Role",
    fields: { subtitle: "Company", location: "Location", period: "Dates", bullets: "What you did", tags: "Technologies" },
  },
  projects: {
    title: "Projects",
    noun: "project",
    titleLabel: "Name",
    fields: { period: "Year", tags: "Technologies", bullets: "Highlights", link: "Link" },
  },
  achievements: {
    title: "Achievements",
    noun: "achievement",
    titleLabel: "Achievement",
    fields: { period: "Year", detail: "One line about it", link: "Link" },
  },
  certifications: {
    title: "Certifications",
    noun: "certificate",
    titleLabel: "Certificate",
    fields: { subtitle: "Issuer", period: "Date", link: "Credential link" },
  },
  community: {
    title: "Community & Leadership",
    noun: "role",
    titleLabel: "Role",
    fields: { subtitle: "Organization", location: "Location", period: "Dates", bullets: "What you did" },
  },
};

/** The skills groups suggested in the admin; any other name works too. */
export const SKILL_GROUPS = [
  "Languages",
  "Frontend",
  "Backend",
  "Databases",
  "Infra & Tools",
  "CS Fundamentals",
  "Interests",
];

export interface ResumeSectionSetting {
  title?: string;
  enabled?: boolean;
}

export type ResumeSectionSettings = Partial<Record<ResumeSectionKey, ResumeSectionSetting>>;

/** A section's title and switch, with the defaults filled in. */
export function sectionSetting(settings: unknown, key: ResumeSectionKey) {
  const own = (settings && typeof settings === "object" ? (settings as ResumeSectionSettings)[key] : undefined) ?? {};
  return { title: own.title?.trim() || SECTION_SPECS[key].title, enabled: own.enabled !== false };
}

export interface ResumeProfileData {
  name: string | null;
  headline: string | null;
  summary: string | null;
  email: string | null;
  phone: string | null;
  location: string | null;
  website: string | null;
  github: string | null;
  linkedin: string | null;
  showEmail: boolean;
  showPhone: boolean;
  showLocation: boolean;
  showWebsite: boolean;
  showGithub: boolean;
  showLinkedin: boolean;
  sections: ResumeSectionSettings;
  pdfUrl: string | null;
  usePdf: boolean;
}

export interface ResumeItemData {
  section: ResumeSectionKey;
  title: string;
  subtitle: string | null;
  location: string | null;
  period: string | null;
  detail: string | null;
  link: string | null;
  tags: string[];
  bullets: string[];
  visible: boolean;
}

/** What the portfolio sections hold, in the shape both the database and src/data/portfolio.ts have. */
export interface PortfolioSource {
  site: { name: string; headline?: string | null; url?: string | null; location?: string | null; resumeUrl?: string | null };
  links: { email?: string | null; phone?: string | null; github?: string | null; linkedin?: string | null };
  about?: { paragraphs?: string[] } | null;
  education: { degree: string; institution: string; period: string; description?: string | null; gpa?: string | null; courses?: string[] }[];
  skillCategories: { title: string; skills: ({ name: string } | string)[] }[];
  experiences: { role: string; company: string; period: string; description: string; technologies: string[] }[];
  projects: { title: string; description: string; highlight?: string | null; technologies: string[]; demoUrl?: string | null; githubUrl?: string | null }[];
  certificates: { title: string; issuer: string; issueDate: string; credentialUrl?: string | null }[];
}

const blank = (value: string | null | undefined) => value?.trim() || null;

/** Splits a paragraph into sentences, for bullet points. */
const sentences = (text: string | null | undefined) =>
  (text ?? "")
    .split(/(?<=[.!?])\s+(?=[A-Z])/)
    .map((part) => part.trim())
    .filter(Boolean);

const item = (section: ResumeSectionKey, title: string, rest: Partial<ResumeItemData> = {}): ResumeItemData => ({
  section,
  title,
  subtitle: null,
  location: null,
  period: null,
  detail: null,
  link: null,
  tags: [],
  bullets: [],
  visible: true,
  ...rest,
});

/**
 * The resume as the portfolio would fill it. Shown on /resume until the owner
 * imports it, and copied by "Import from portfolio". Achievements and community
 * have no portfolio source, so they start empty.
 */
export function resumeFromPortfolio(source: PortfolioSource): { profile: ResumeProfileData; items: ResumeItemData[] } {
  const profile: ResumeProfileData = {
    name: null,
    headline: blank(source.site.headline),
    summary: blank(source.about?.paragraphs?.[0]),
    email: blank(source.links.email),
    phone: blank(source.links.phone),
    location: blank(source.site.location),
    website: blank(source.site.url),
    github: blank(source.links.github),
    linkedin: blank(source.links.linkedin),
    showEmail: true,
    showPhone: false,
    showLocation: false,
    showWebsite: true,
    showGithub: true,
    showLinkedin: true,
    sections: {},
    pdfUrl: blank(source.site.resumeUrl),
    usePdf: false,
  };

  const items: ResumeItemData[] = [
    ...source.education.map((e) =>
      item("education", e.degree, {
        subtitle: blank(e.institution),
        period: blank(e.period),
        detail: blank(e.gpa),
        bullets: [
          ...sentences(e.description),
          ...(e.courses?.length ? [`Coursework: ${e.courses.join(", ")}`] : []),
        ],
      }),
    ),
    ...source.skillCategories.map((c) =>
      item("skills", c.title, { tags: c.skills.map((s) => (typeof s === "string" ? s : s.name)) }),
    ),
    ...source.experiences.map((e) =>
      item("experience", e.role, {
        subtitle: blank(e.company),
        period: blank(e.period),
        bullets: sentences(e.description),
        tags: e.technologies,
      }),
    ),
    ...source.projects.map((p) =>
      item("projects", p.title, {
        tags: p.technologies,
        bullets: [...sentences(p.description), ...(p.highlight ? [p.highlight] : [])],
        link: blank(p.demoUrl) ?? blank(p.githubUrl),
      }),
    ),
    ...source.certificates.map((c) =>
      item("certifications", c.title, {
        subtitle: blank(c.issuer),
        period: blank(c.issueDate),
        link: blank(c.credentialUrl),
      }),
    ),
  ];

  return { profile, items };
}

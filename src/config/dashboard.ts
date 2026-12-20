/**
 * How the dashboard sorts technologies and projects. Add a name here when a new
 * skill or project category shows up under "Other".
 */
const TECH_CATEGORIES = {
  Backend: [
    "Node.js", "NestJS", "Express.js", "ASP.NET Core", "Django", "REST APIs", "Socket.io",
    "Cloud Functions", "C#", "Java", "Python", "Go", "SQL", "LINQ",
    "PostgreSQL", "MySQL", "SQL Server", "SQLite", "MongoDB",
  ],
  Frontend: [
    "React", "Next.js", "Angular", "TypeScript", "JavaScript", "Tailwind CSS", "Bootstrap", "SASS",
    "Framer Motion", "Redux",
  ],
  Mobile: ["Flutter", "Dart", "Firebase", "BLoC", "Android", "iOS"],
  DevOps: ["Docker", "Azure", "Git", "GitHub", "Linux", "Postman", "VS Code"],
} as const;

export type TechCategory = keyof typeof TECH_CATEGORIES | "Other";
export const TECH_CATEGORY_ORDER = [...Object.keys(TECH_CATEGORIES), "Other"] as TechCategory[];

/** Other spellings of a name above, so that it is counted once. */
const TECH_ALIASES: Record<string, string> = {
  "rest api": "REST APIs",
  "ms sql server": "SQL Server",
  "nest.js": "NestJS",
  node: "Node.js",
  express: "Express.js",
};

/** A project's type, from its category. Any other category is shown under its own name. */
const PROJECT_TYPES: Record<string, string> = {
  mobile: "Mobile",
  frontend: "Web",
  backend: "Web",
  "full-stack": "Web",
  web: "Web",
  ml: "ML",
  ai: "ML",
  "machine learning": "ML",
};

const CATEGORY_OF = new Map(
  Object.entries(TECH_CATEGORIES).flatMap(([category, names]) =>
    names.map((name) => [name.toLowerCase(), category as TechCategory] as const),
  ),
);

/** What a technology is compared by: its name in lower case, or the usual one for an alias. */
export const techKey = (name: string) => {
  const key = name.trim().toLowerCase();
  return (TECH_ALIASES[key] ?? key).toLowerCase();
};

/** Each technology once, however often and however it is written. */
export const distinctTech = (names: string[]) => new Set(names.map(techKey).filter(Boolean));

/** How many different technologies fall in each category, without the empty ones. */
export function techDistribution(names: string[]) {
  const counts = new Map<TechCategory, number>();
  for (const key of distinctTech(names)) {
    const category = CATEGORY_OF.get(key) ?? "Other";
    counts.set(category, (counts.get(category) ?? 0) + 1);
  }
  return TECH_CATEGORY_ORDER.flatMap((name) => {
    const value = counts.get(name);
    return value ? [{ name, value }] : [];
  });
}

export const projectType = (category: string) =>
  PROJECT_TYPES[category.trim().toLowerCase()] ?? category.trim();

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

/** The start of a period typed as "2023 — Present" or "Mar 2024 - Jan 2025". */
export function periodStart(period: string): Date | null {
  const match = /(?:\b([a-z]{3})[a-z]*\.?\s+)?\b((?:19|20)\d{2})\b/i.exec(period);
  if (!match) return null;
  return new Date(Date.UTC(Number(match[2]), Math.max(0, MONTHS.indexOf(match[1]?.toLowerCase())), 1));
}

/** Full years between two dates. */
export function yearsBetween(from: Date, to: Date): number {
  const years = to.getUTCFullYear() - from.getUTCFullYear();
  const reached =
    to.getUTCMonth() > from.getUTCMonth() ||
    (to.getUTCMonth() === from.getUTCMonth() && to.getUTCDate() >= from.getUTCDate());
  return Math.max(0, reached ? years : years - 1);
}

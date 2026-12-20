import type { LucideIcon } from "lucide-react";
import {
  Award,
  Briefcase,
  Code2,
  Compass,
  FileText,
  FolderGit2,
  Gauge,
  Image,
  Inbox,
  LayoutDashboard,
  Settings,
  Sparkles,
  User,
} from "lucide-react";

/**
 * One entry of the sidebar. A new manager page only has to be added to one of
 * the two lists below.
 *
 * `countKey` is the matching field on `AdminDashboardCounts`; sections that map
 * to several tables (Skills) point at the one number worth showing.
 */
export interface AdminSection {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Field on the overview payload this section's counter comes from. */
  countKey?: AdminCountKey;
}

export type AdminCountKey =
  | "projects"
  | "certificates"
  | "skills"
  | "skillCategories"
  | "experiences"
  | "education"
  | "navItems"
  | "heroStats"
  | "quickFacts"
  | "tickerSkills"
  | "certificateStats"
  | "issuingOrganizations"
  | "mediaAssets";

/** The everyday pages, at the top of the sidebar. */
export const MAIN_SECTIONS: readonly AdminSection[] = [
  {
    label: "Dashboard",
    href: "/admin/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "About",
    href: "/admin/about",
    icon: User,
    countKey: "quickFacts",
  },
  {
    label: "Projects",
    href: "/admin/projects",
    icon: FolderGit2,
    countKey: "projects",
  },
  {
    label: "Skills",
    href: "/admin/skills",
    icon: Code2,
    countKey: "skills",
  },
  {
    label: "Experience",
    href: "/admin/experience",
    icon: Briefcase,
    countKey: "experiences",
  },
  {
    label: "Resume",
    href: "/admin/resume",
    icon: FileText,
  },
  {
    label: "Contact",
    href: "/admin/contact",
    icon: Inbox,
  },
];

/** Every other manager page, under "More". */
export const MORE_SECTIONS: readonly AdminSection[] = [
  {
    label: "Certificates",
    href: "/admin/certificates",
    icon: Award,
    countKey: "certificates",
  },
  {
    label: "Hero & stats",
    href: "/admin/hero",
    icon: Sparkles,
    countKey: "heroStats",
  },
  {
    label: "Site config",
    href: "/admin/site-config",
    icon: Settings,
  },
  {
    label: "Navigation",
    href: "/admin/site-config?tab=nav",
    icon: Compass,
    countKey: "navItems",
  },
  {
    label: "Media",
    href: "/admin/media",
    icon: Image,
    countKey: "mediaAssets",
  },
  {
    label: "Dashboard metrics",
    href: "/admin/metrics",
    icon: Gauge,
  },
];

/** True when `href` is the section currently being viewed, query string included. */
export function isActiveSection(href: string, pathname: string, search: string): boolean {
  const [base, query] = href.split("?");
  if (base !== pathname) return false;
  if (!query) return true;

  /// Only the Navigation entry carries a query, so an exact match on it is
  /// enough — no need to diff arbitrary parameter sets.
  return search.includes(query);
}

/** Splits "3 items" style labels without pulling in an i18n layer. */
export function pluralise(count: number, singular: string, plural = `${singular}s`): string {
  return count === 1 ? singular : plural;
}
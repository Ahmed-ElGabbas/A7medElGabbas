"use client";

import Link from "next/link";
import {
  Award,
  Briefcase,
  Building2,
  Code2,
  Compass,
  Feather,
  FolderGit2,
  Gauge,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  Layers,
  Plus,
  Quote,
  Settings,
  Share2,
  Sparkles,
  Target,
  TrendingUp,
  Type,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { useDashboardOverview } from "./overview-context";
import { pluralise } from "./sections";
import type { AdminActivityKind } from "@/lib/admin-api";

/** How many activity rows to show. The API is asked for this many too. */
const ACTIVITY_LIMIT = 10;

/** One icon per content table, so the feed reads as a log rather than a list. */
const ACTIVITY_ICON: Record<AdminActivityKind, LucideIcon> = {
  project: FolderGit2,
  certificate: Award,
  "certificate-stat": TrendingUp,
  "issuing-organization": Building2,
  "skill-category": Layers,
  skill: Code2,
  "skill-spotlight": Sparkles,
  "ticker-skill": Type,
  experience: Briefcase,
  education: GraduationCap,
  "quick-fact": Zap,
  "nav-item": Compass,
  stat: Gauge,
  "site-config": Settings,
  "social-links": Share2,
  about: Feather,
  "philosophy-quote": Quote,
  "future-goals": Target,
};

/**
 * Coarse "time since" label.
 *
 * Hand-rolled rather than `Intl.RelativeTimeFormat` so the output is identical
 * on the server and in the browser: a locale-formatted string would differ
 * between the SSR pass and hydration and trip a mismatch warning.
 */
function relativeTime(iso: string): string {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return "";

  const seconds = Math.round((Date.now() - then) / 1000);
  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  const weeks = Math.floor(days / 7);
  if (weeks < 6) return `${weeks}w ago`;

  /// Past a month an exact relative offset stops being useful; the ISO date is
  /// unambiguous and needs no locale.
  return iso.slice(0, 10);
}

export default function AdminDashboardClient() {
  const overview = useDashboardOverview();

  if (!overview) {
    return (
      <div className="adm-page">
        <h1 className="adm-title">Dashboard</h1>
        <p className="mt-3 text-[0.9375rem] font-medium text-destructive">
          Could not load the dashboard from the API. Check that the backend is running, then
          reload.
        </p>
      </div>
    );
  }

  const { counts, contact, activity } = overview;

  const tiles = [
    {
      label: "Projects",
      unit: "project",
      value: counts.projects,
      href: "/admin/projects",
      icon: FolderGit2,
    },
    {
      label: "Certificates",
      unit: "certificate",
      value: counts.certificates,
      href: "/admin/certificates",
      icon: Award,
    },
    { label: "Skills", unit: "skill", value: counts.skills, href: "/admin/skills", icon: Code2 },
    {
      label: "Roles",
      unit: "role",
      value: counts.experiences,
      href: "/admin/experience",
      icon: Briefcase,
    },
  ];

  const quickActions = [
    { label: "Add project", href: "/admin/projects?new=1", icon: Plus },
    { label: "Add certificate", href: "/admin/certificates?new=1", icon: Plus },
    { label: "Upload media", href: "/admin/media", icon: ImageIcon },
    { label: "Edit site config", href: "/admin/site-config", icon: Settings },
  ];

  const rows = activity.slice(0, ACTIVITY_LIMIT);

  return (
    <div className="adm-page space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
        <div>
          <p className="eyebrow">Portfolio admin</p>
          <h1 className="adm-title mt-2">
            <span className="mark">Dashboard</span>
          </h1>
        </div>

        <p className="eyebrow">
          {counts.mediaAssets} {pluralise(counts.mediaAssets, "media file")} / {counts.skillCategories}{" "}
          {pluralise(counts.skillCategories, "skill category", "skill categories")} / {counts.education}{" "}
          {pluralise(counts.education, "education entry", "education entries")}
        </p>
      </div>

      {/* Content counts: the same big numerals as the public site */}
      <section aria-label="Content overview" className="grid grid-cols-2 gap-x-6 gap-y-8 xl:grid-cols-4">
        {tiles.map((tile) => {
          const Icon = tile.icon;
          return (
            <Link
              key={tile.label}
              href={tile.href}
              className="group border-t border-foreground pt-4 transition-colors"
            >
              <span className="flex items-start justify-between gap-3">
                <span className="text-[clamp(2.75rem,5vw,4.5rem)] leading-none font-semibold tracking-[-0.055em] tabular-nums">
                  {tile.value}
                </span>
                <Icon
                  className="h-5 w-5 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
                  strokeWidth={1.5}
                  aria-hidden
                />
              </span>
              <span className="eyebrow mt-2 block text-foreground">
                <span className="link-draw">{tile.label}</span>
              </span>
            </Link>
          );
        })}
      </section>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Unread messages: the one number that is time-sensitive, so it turns
            yellow when there is something to read. */}
        <section
          aria-label="Contact inbox summary"
          className={`flex flex-col rounded-xl p-6 ${
            contact.unread > 0 ? "bg-marker text-marker-foreground" : "bg-wash"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <span className="text-[3.5rem] leading-none font-semibold tracking-[-0.055em] tabular-nums">
              {contact.unread}
            </span>
            <Inbox className="h-5 w-5 shrink-0" strokeWidth={1.5} aria-hidden />
          </div>
          <p className="mt-2 text-sm">
            unread {pluralise(contact.unread, "message")} of {contact.total}
          </p>

          <Link
            href="/admin/contact"
            className="link-draw mt-auto inline-flex items-center gap-1.5 self-start pt-6 text-[0.9375rem] font-medium"
          >
            Open inbox
            <span aria-hidden>→</span>
          </Link>
        </section>

        {/* Quick actions */}
        <section aria-label="Quick actions" className="panel p-6 lg:col-span-2">
          <h2 className="eyebrow">Quick actions</h2>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link
                  key={action.label}
                  href={action.href}
                  className="flex min-h-12 items-center gap-3 rounded-lg border border-border px-4 text-[0.9375rem] font-medium transition-colors hover:border-foreground hover:bg-accent"
                >
                  <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} aria-hidden />
                  {action.label}
                </Link>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recent activity */}
      <section aria-label="Recent activity">
        <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-foreground pt-4">
          <h2 className="text-xl font-semibold tracking-[-0.03em]">Recent activity</h2>
          <p className="eyebrow">
            Last {rows.length} {pluralise(rows.length, "change")}, newest first
          </p>
        </div>

        {rows.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">Nothing has been edited yet.</p>
        ) : (
          <ul className="mt-3">
            {rows.map((entry) => {
              const Icon = ACTIVITY_ICON[entry.kind];

              return (
                <li key={entry.id} className="border-b border-border">
                  <Link
                    href={entry.href}
                    className="-mx-3 flex items-center gap-4 rounded-lg px-3 py-3 transition-colors hover:bg-accent"
                  >
                    <Icon className="h-[1.125rem] w-[1.125rem] shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />

                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[0.9375rem] font-medium">{entry.title}</span>
                      <span className="eyebrow block truncate">{entry.section}</span>
                    </span>

                    {/* Relative labels are computed from Date.now(), which differs
                        by a second between the SSR pass and hydration. */}
                    <time
                      dateTime={entry.updatedAt}
                      title={entry.updatedAt}
                      suppressHydrationWarning
                      className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground"
                    >
                      {relativeTime(entry.updatedAt)}
                    </time>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

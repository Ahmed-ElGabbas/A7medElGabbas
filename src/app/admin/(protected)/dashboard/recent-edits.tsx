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
  Layers,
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
import { relativeTime } from "./relative-time";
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

/** The latest changes to any content, from the overview the layout already loads. */
export default function RecentEdits() {
  const overview = useDashboardOverview();
  if (!overview) return null;

  const rows = overview.activity.slice(0, ACTIVITY_LIMIT);

  return (
    <section aria-label="Recent edits">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-t border-foreground pt-4">
        <h2 className="text-xl font-semibold tracking-[-0.03em]">Recent edits</h2>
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
  );
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { PROJECT_STATUS_LABELS, type ProjectStatus } from "@/lib/admin-api";
import { relativeTime } from "./relative-time";
import { SourceNote, type Source } from "./source-note";

export interface FeedRow {
  id: string;
  title: string;
  /** The project's category, or the commit's repository. */
  detail: string;
  date: string;
  href: string;
  /** Missing for a commit whose repository belongs to no project. */
  status?: ProjectStatus;
}

const STATUS_STYLE: Record<ProjectStatus, string> = {
  DEPLOYED: "border-marker bg-marker text-marker-foreground",
  COMPLETED: "border-foreground",
  IN_PROGRESS: "border-border bg-wash text-muted-foreground",
};

function StatusBadge({ status }: { status: ProjectStatus }) {
  return (
    <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLE[status]}`}>
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}

const TABS = { projects: "Projects", commits: "Commits" } as const;
type Tab = keyof typeof TABS;

export function ActivityFeed({
  projects,
  commits,
}: {
  projects: Source<FeedRow[]>;
  commits: Source<FeedRow[]>;
}) {
  const [tab, setTab] = useState<Tab>("projects");
  const source = tab === "projects" ? projects : commits;

  return (
    <>
      <div role="group" aria-label="Show" className="mb-3 flex gap-2">
        {(Object.keys(TABS) as Tab[]).map((option) => (
          <button
            key={option}
            type="button"
            className="tab"
            aria-pressed={tab === option}
            onClick={() => setTab(option)}
          >
            {TABS[option]}
          </button>
        ))}
      </div>

      {source.state !== "ready" ? (
        <SourceNote source={source} empty={tab === "projects" ? "Add a project first." : "No commits found."} />
      ) : (
        <ul>
          {source.data.map((row) => {
            const external = row.href.startsWith("https://");
            return (
              <li key={row.id} className="border-b border-border last:border-0">
                <Link
                  href={row.href}
                  target={external ? "_blank" : undefined}
                  rel={external ? "noreferrer" : undefined}
                  className="-mx-3 flex items-center gap-4 rounded-lg px-3 py-3 transition-colors hover:bg-accent"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[0.9375rem] font-medium">{row.title}</span>
                    <span className="block truncate font-mono text-xs text-muted-foreground">{row.detail}</span>
                  </span>
                  <span className="flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-4">
                    {row.status ? <StatusBadge status={row.status} /> : null}
                    {/* Computed from Date.now(), so it can differ by a second on hydration. */}
                    <time
                      dateTime={row.date}
                      title={row.date}
                      suppressHydrationWarning
                      className="text-right font-mono text-xs tabular-nums text-muted-foreground sm:w-20"
                    >
                      {relativeTime(row.date)}
                    </time>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

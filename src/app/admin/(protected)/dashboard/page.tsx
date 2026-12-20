import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import {
  Activity,
  CalendarRange,
  FolderGit2,
  GitCommitHorizontal,
  GitMerge,
  Percent,
  Plus,
  Settings,
  Timer,
} from "lucide-react";
import { PROJECT_STATUS_LABELS } from "@/lib/admin-api";
import { getGitHubYear, getLatestCommits } from "@/server/services/github";
import {
  getExperienceNumbers,
  getLatestProjects,
  getProjectNumbers,
  getStatusByRepo,
  getTechStack,
} from "@/server/services/insights";
import { getResponseTime, getTestCoverage, getUptime } from "@/server/services/metrics";
import { ActivityFeed, type FeedRow } from "./activity-feed";
import { DonutChart, MonthlyChart, ProjectsChart, WeekdayChart, WeeklyChart } from "./charts";
import RecentEdits from "./recent-edits";
import { relativeTime } from "./relative-time";
import { pluralise } from "./sections";
import { readSource } from "./source";
import { ChartPanel, KpiCard, Skeleton, StatBadge } from "./widgets";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Dashboard",
};

const QUICK_ACTIONS = [
  { label: "Add project", href: "/admin/projects?new=1", icon: Plus },
  { label: "Add certificate", href: "/admin/certificates?new=1", icon: Plus },
  { label: "Upload media", href: "/admin/media", icon: Plus },
  { label: "Edit site config", href: "/admin/site-config", icon: Settings },
];

/** "3 commits", with the number grouped. */
const count = (value: number, singular: string, plural?: string) =>
  `${value.toLocaleString("en-US")} ${pluralise(value, singular, plural)}`;

/**
 * The page right after login. Every widget reads its own source and streams in
 * when it is ready, so a slow or failing one never holds back the rest. A number
 * is either measured or typed in by the owner; without a source the widget says
 * what to set up.
 */
export default function AdminDashboardPage() {
  const year = new Date().getUTCFullYear();

  return (
    <div className="adm-page space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-4 pb-2">
        <h1 className="adm-title">
          <span className="mark">Dashboard</span>
        </h1>
        <nav aria-label="Quick actions" className="flex flex-wrap gap-2">
          {QUICK_ACTIONS.map(({ label, href, icon: Icon }) => (
            <Link key={label} href={href} className="adm-btn">
              <Icon className="size-4" strokeWidth={1.75} aria-hidden />
              {label}
            </Link>
          ))}
        </nav>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          icon={FolderGit2}
          label="Finished projects"
          read={getProjectNumbers}
          empty="Add a project first."
          show={({ finished, total, deployed }) => ({
            value: String(finished),
            note: `Of ${count(total, "project")}, ${deployed} deployed`,
          })}
        />
        <KpiCard
          icon={GitCommitHorizontal}
          label={`Commits in ${year}`}
          read={getGitHubYear}
          empty="No commits found."
          show={({ commits, commitsThisMonth }) => ({
            value: String(commits),
            note: `${commitsThisMonth.toLocaleString("en-US")} this month`,
          })}
        />
        <KpiCard
          icon={CalendarRange}
          label="Years of experience"
          read={getExperienceNumbers}
          empty="Add a role with a year in its period, under Experience."
          show={({ years, since, technologies }) => ({
            value: String(years),
            unit: pluralise(years, "year"),
            note: `Since ${since}, with ${count(technologies, "technology", "technologies")}`,
          })}
        />
        <KpiCard
          icon={Timer}
          label="Average API response"
          read={getResponseTime}
          empty="It is measured from now on. Open the site or save something to add the first request."
          show={({ ms, requests, previousMs, days }) => ({
            value: String(ms),
            unit: "ms",
            note:
              `Last ${days} days, ${count(requests, "request")}` +
              (previousMs === null ? "" : `. ${previousMs} ms the week before`),
          })}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatBadge
          icon={Percent}
          label="Test coverage"
          read={getTestCoverage}
          empty="Enter it under Dashboard metrics."
          show={({ percent, date, source }) => ({
            value: `${percent}%`,
            tag: source === "manual" ? "Manual" : undefined,
            note: date ? `Last updated ${date}` : "No date given",
          })}
        />
        <StatBadge
          icon={Activity}
          label="Uptime"
          read={getUptime}
          empty="The first scheduled check has not run yet."
          show={({ percent, checks, sites, lastCheck, days }) => ({
            value: `${percent}%`,
            note: `${count(checks, "check")} of ${count(sites, "site")} in ${days} days, last ${relativeTime(lastCheck)}`,
          })}
        />
        <StatBadge
          icon={GitMerge}
          label="Merged pull requests"
          read={getGitHubYear}
          empty="No pull requests found."
          show={({ mergedPullRequests }) => ({
            value: mergedPullRequests.toLocaleString("en-US"),
            note: "All time, on GitHub",
          })}
        />
      </div>

      <ChartPanel
        title="Commits and pull requests"
        note={`Per month in ${year}, from GitHub`}
        height="h-80"
        read={getGitHubYear}
        empty="No activity found."
        draw={({ months }) => <MonthlyChart data={months} />}
      />

      <ChartPanel
        title="Contributions per week"
        note={`Across ${year}, from GitHub: commits, pull requests, reviews and issues`}
        height="h-60"
        read={getGitHubYear}
        empty="No activity found."
        draw={({ weeks }) => <WeeklyChart data={weeks} />}
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <ChartPanel
          title="Tech stack"
          note="Different technologies in your skills and projects"
          height="h-64"
          read={async () => {
            const stack = await getTechStack();
            return stack.length > 0 ? stack : null;
          }}
          empty="Add skills or projects first."
          draw={(stack) => <DonutChart data={stack} unit="in total" />}
        />
        <ChartPanel
          title="Projects"
          note="From the Projects page"
          height="h-64"
          read={async () => {
            const numbers = await getProjectNumbers();
            return numbers.total > 0 ? numbers : null;
          }}
          empty="Add a project first."
          draw={({ byStatus, byType }) => (
            <ProjectsChart
              byStatus={byStatus.map(({ name, value }) => ({ name: PROJECT_STATUS_LABELS[name], value }))}
              byType={byType}
            />
          )}
        />
      </div>

      <ChartPanel
        title="Commits by weekday"
        note={`Across ${year}, from GitHub`}
        height="h-60"
        read={async () => {
          const { commits, weekdays } = await getGitHubYear();
          return commits > 0 ? weekdays : null;
        }}
        empty="No commits this year yet."
        draw={(weekdays) => <WeekdayChart data={weekdays} />}
      />

      <section aria-label="Latest projects and commits" className="panel min-w-0 p-5 sm:p-6">
        <h2 className="mb-5 text-xl font-semibold tracking-[-0.03em]">Latest work</h2>
        <Suspense fallback={<Skeleton className="h-80" />}>
          <LatestWork />
        </Suspense>
      </section>

      <div className="pt-4">
        <RecentEdits />
      </div>
    </div>
  );
}

async function LatestWork() {
  const [projects, commits] = await Promise.all([
    readSource<FeedRow[]>(async () => {
      const rows = await getLatestProjects();
      return rows.length === 0
        ? null
        : rows.map(({ id, title, category, status, updatedAt }) => ({
            id,
            title,
            detail: category,
            status,
            date: updatedAt,
            href: `/admin/projects?id=${encodeURIComponent(id)}`,
          }));
    }),
    readSource<FeedRow[]>(async () => {
      const [rows, statuses] = await Promise.all([getLatestCommits(), getStatusByRepo()]);
      return rows.length === 0
        ? null
        : rows.map(({ id, title, repo, url, date }) => ({
            id,
            title,
            detail: repo,
            date,
            href: url,
            status: statuses[repo.toLowerCase()],
          }));
    }),
  ]);
  return <ActivityFeed projects={projects} commits={commits} />;
}

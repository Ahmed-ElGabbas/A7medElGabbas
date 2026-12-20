import "server-only";
import { unstable_cache } from "next/cache";
import { cache } from "react";
import type { ContributionDay, ContributionWeek } from "@/lib/contributions";
import { NotConnected } from "@/server/errors";

const API = "https://api.github.com";
const ONE_HOUR = 3600;
const SETUP = "Set GITHUB_USERNAME and GITHUB_TOKEN, then redeploy.";

export interface GitHubYear {
  year: number;
  commits: number;
  commitsThisMonth: number;
  contributions: number;
  mergedPullRequests: number;
  months: { month: number; commits: number; pullRequests: number }[];
  weeks: { start: string; contributions: number }[];
  /** Commits per weekday, Sunday first. */
  weekdays: number[];
}

export interface GitHubCommit {
  id: string;
  title: string;
  repo: string;
  url: string;
  date: string;
}

interface MonthData {
  commitContributionsByRepository: {
    contributions: { nodes: { occurredAt: string; commitCount: number }[] };
  }[];
  pullRequestContributions: { totalCount: number };
}

type YearData = {
  year: {
    contributionCalendar: {
      totalContributions: number;
      weeks: { contributionDays: { date: string; contributionCount: number }[] }[];
    };
  };
  merged: { totalCount: number };
} & Record<`m${number}`, MonthData>;

/** GitHub sorts a person's active days into four quarters by how busy they were. */
const LEVELS = {
  NONE: 0,
  FIRST_QUARTILE: 1,
  SECOND_QUARTILE: 2,
  THIRD_QUARTILE: 3,
  FOURTH_QUARTILE: 4,
} as const satisfies Record<string, ContributionDay["level"]>;

interface CalendarData {
  contributionsCollection: {
    contributionCalendar: {
      weeks: {
        contributionDays: { date: string; contributionCount: number; contributionLevel: keyof typeof LEVELS }[];
      }[];
    };
  };
}

function credentials() {
  const username = process.env.GITHUB_USERNAME?.trim();
  if (!username || !hasGitHubToken()) throw new NotConnected(SETUP);
  return username;
}

const hasGitHubToken = () => Boolean(process.env.GITHUB_TOKEN?.trim());

/** The token is read here and goes nowhere but GitHub: not to a page, a log or a cache key. */
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(API + path, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(10_000),
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${process.env.GITHUB_TOKEN?.trim()}`,
      "User-Agent": "portfolio-dashboard",
    },
  });
  if (response.status === 401) {
    throw new NotConnected("GitHub refused GITHUB_TOKEN. It may have expired: create a new one.");
  }
  if (!response.ok) throw new Error(`GitHub answered ${response.status}`);
  return (await response.json()) as T;
}

/** Runs a GraphQL query about one user. It gets the name as `$login`. */
async function queryUser<T>(username: string, query: string): Promise<T> {
  const { data, errors } = await request<{
    data?: { user: T | null };
    errors?: { type?: string }[];
  }>("/graphql", { method: "POST", body: JSON.stringify({ query, variables: { login: username } }) });
  if (errors?.some((error) => error.type === "NOT_FOUND")) {
    throw new NotConnected(`GitHub has no user called ${username}.`);
  }
  if (errors || !data?.user) throw new Error("GitHub could not answer the contributions query");
  return data.user;
}

/**
 * The year so far. Commits are asked for month by month because GitHub lists at
 * most 100 days per repository, and it counts them the way a profile page does:
 * on default branches only.
 */
async function fetchYear(username: string, today: string): Promise<GitHubYear> {
  const year = Number(today.slice(0, 4));
  const lastMonth = Number(today.slice(5, 7));
  const numbers = Array.from({ length: lastMonth }, (_, index) => index + 1);

  const range = (from: string, to: string) => `(from:"${from}T00:00:00Z",to:"${to}T23:59:59Z")`;
  const date = (month: number, day: number) =>
    `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  const daysIn = (month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate();

  const query = `query($login:String!){ user(login:$login){
    year: contributionsCollection${range(date(1, 1), today)}{
      contributionCalendar{ totalContributions weeks{ contributionDays{ date contributionCount } } }
    }
    merged: pullRequests(states:MERGED){ totalCount }
    ${numbers
      .map(
        (month) => `m${month}: contributionsCollection${range(date(month, 1), date(month, daysIn(month)))}{
      commitContributionsByRepository(maxRepositories:100){
        contributions(first:31){ nodes{ occurredAt commitCount } }
      }
      pullRequestContributions{ totalCount }
    }`,
      )
      .join("\n")}
  } }`;

  const user = await queryUser<YearData>(username, query);

  const weekdays = [0, 0, 0, 0, 0, 0, 0];
  const months = numbers.map((month) => {
    const { commitContributionsByRepository: repos, pullRequestContributions: pulls } = user[`m${month}`];
    let commits = 0;
    for (const day of repos.flatMap((repo) => repo.contributions.nodes)) {
      commits += day.commitCount;
      weekdays[new Date(day.occurredAt.slice(0, 10)).getUTCDay()] += day.commitCount;
    }
    return { month, commits, pullRequests: pulls.totalCount };
  });

  const { totalContributions, weeks } = user.year.contributionCalendar;
  return {
    year,
    commits: months.reduce((sum, month) => sum + month.commits, 0),
    commitsThisMonth: months.at(-1)?.commits ?? 0,
    contributions: totalContributions,
    mergedPullRequests: user.merged.totalCount,
    months,
    weeks: weeks.map(({ contributionDays }) => ({
      start: contributionDays[0].date,
      contributions: contributionDays.reduce((sum, day) => sum + day.contributionCount, 0),
    })),
    weekdays,
  };
}

/** The last twelve months day by day, which is what GitHub gives when no dates are asked for. */
async function fetchCalendar(username: string): Promise<ContributionWeek[]> {
  const { contributionsCollection } = await queryUser<CalendarData>(
    username,
    `query($login:String!){ user(login:$login){ contributionsCollection{ contributionCalendar{
      weeks{ contributionDays{ date contributionCount contributionLevel } }
    } } } }`,
  );
  return contributionsCollection.contributionCalendar.weeks.map(({ contributionDays }) =>
    contributionDays.map((day) => ({
      date: day.date,
      count: day.contributionCount,
      level: LEVELS[day.contributionLevel],
    })),
  );
}

async function fetchCommits(username: string): Promise<GitHubCommit[]> {
  const { items } = await request<{
    items: {
      sha: string;
      html_url: string;
      commit: { message: string; author: { date: string } };
      repository: { full_name: string };
    }[];
  }>(`/search/commits?q=${encodeURIComponent(`author:${username}`)}&sort=author-date&order=desc&per_page=8`);

  return items.map(({ sha, html_url, commit, repository }) => ({
    id: sha,
    title: commit.message.split("\n")[0],
    repo: repository.full_name,
    url: html_url,
    date: new Date(commit.author.date).toISOString(),
  }));
}

// Kept for an hour across requests, so the dashboard opens fast and stays far
// from GitHub's limits. A failure is not kept. React's cache() lets several
// widgets on one page share one call.
const cachedYear = unstable_cache(fetchYear, ["github-year"], { revalidate: ONE_HOUR });
// The public page shows this one, so it is kept longer.
const cachedCalendar = unstable_cache(fetchCalendar, ["github-calendar"], { revalidate: 6 * ONE_HOUR });
const cachedCommits = unstable_cache(fetchCommits, ["github-commits"], { revalidate: ONE_HOUR });

export const getGitHubYear = cache(async () =>
  cachedYear(credentials(), new Date().toISOString().slice(0, 10)),
);
export const getLatestCommits = cache(async () => cachedCommits(credentials()));
export async function getContributionWeeks(username: string): Promise<ContributionWeek[]> {
  if (!hasGitHubToken()) throw new NotConnected("GITHUB_TOKEN is not set");
  return cachedCalendar(username);
}

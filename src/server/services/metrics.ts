import "server-only";
import type { z } from "zod";
import { db } from "@/server/db";
import { NotConnected } from "@/server/errors";
import type { dashboardMetricsSchema } from "@/server/schemas/metrics";

const DAY = 24 * 60 * 60 * 1000;
const daysAgo = (days: number) => new Date(Date.now() - days * DAY);

/* ---------------------------- API response time --------------------------- */

const RESPONSE_DAYS = 7;

/** The measured average over the last week, or null when nothing was measured. */
export async function getResponseTime() {
  const average = async (gte: Date, lt?: Date) => {
    const { _sum } = await db().responseMetric.aggregate({
      where: { hour: { gte, lt } },
      _sum: { requests: true, totalMs: true },
    });
    const requests = _sum.requests ?? 0;
    return { requests, ms: requests ? Math.round((_sum.totalMs ?? 0) / requests) : null };
  };

  const [now, before] = await Promise.all([
    average(daysAgo(RESPONSE_DAYS)),
    average(daysAgo(2 * RESPONSE_DAYS), daysAgo(RESPONSE_DAYS)),
  ]);
  if (now.ms === null) return null;
  return { ms: now.ms, requests: now.requests, previousMs: before.ms, days: RESPONSE_DAYS };
}

/* --------------------------------- uptime --------------------------------- */

const UPTIME_DAYS = 30;
const KEEP_DAYS = 90;

/** The portfolio itself and the demo of every deployed project. */
async function watchedUrls(): Promise<string[]> {
  const [site, projects] = await Promise.all([
    db().siteConfig.findUnique({ where: { id: 1 }, select: { url: true } }),
    db().project.findMany({ where: { status: "DEPLOYED" }, select: { demoUrl: true } }),
  ]);
  const urls = [site?.url, ...projects.map((project) => project.demoUrl)];
  return [...new Set(urls.filter((url): url is string => !!url && /^https?:\/\//.test(url)))];
}

async function visit(url: string) {
  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
      headers: { "User-Agent": "portfolio-uptime-check" },
    });
    await response.body?.cancel();
    return { url, ok: response.ok, statusCode: response.status };
  } catch {
    return { url, ok: false, statusCode: null };
  }
}

/** The scheduled job: visits each address once and drops what is too old to show. */
export async function runUptimeChecks() {
  const checks = await Promise.all((await watchedUrls()).map(visit));
  await db().uptimeCheck.createMany({ data: checks });
  await Promise.all([
    db().uptimeCheck.deleteMany({ where: { checkedAt: { lt: daysAgo(KEEP_DAYS) } } }),
    db().responseMetric.deleteMany({ where: { hour: { lt: daysAgo(KEEP_DAYS) } } }),
  ]);
  return { checked: checks.length, up: checks.filter((check) => check.ok).length };
}

/** The share of successful visits in 30 days, or null before the first one. */
export async function getUptime() {
  const urls = await watchedUrls();
  const where = { url: { in: urls }, checkedAt: { gte: daysAgo(UPTIME_DAYS) } };
  const [checks, up, last] = await Promise.all([
    db().uptimeCheck.count({ where }),
    db().uptimeCheck.count({ where: { ...where, ok: true } }),
    db().uptimeCheck.findFirst({ where, orderBy: { checkedAt: "desc" }, select: { checkedAt: true } }),
  ]);
  if (!last) {
    if (process.env.CRON_SECRET?.trim()) return null;
    throw new NotConnected("Set CRON_SECRET on Vercel and in the GitHub repository's Actions secrets.");
  }
  return {
    // Rounded down, so that one failed visit can never read as 100%.
    percent: Math.floor((up / checks) * 1000) / 10,
    checks,
    sites: urls.length,
    lastCheck: last.checkedAt.toISOString(),
    days: UPTIME_DAYS,
  };
}

/* ------------------------------ test coverage ----------------------------- */

const day = (date: Date | null | undefined) => date?.toISOString().slice(0, 10) ?? null;

/**
 * Where the dashboard gets test coverage. The owner types it in for now; to read
 * a coverage service instead, call it here and return `source: "automatic"`.
 */
export async function getTestCoverage(): Promise<{
  percent: number;
  date: string | null;
  source: "manual" | "automatic";
} | null> {
  const { testCoverage, testCoverageDate } = await getDashboardMetrics();
  if (testCoverage === null) return null;
  return { percent: testCoverage, date: testCoverageDate, source: "manual" };
}

export async function getDashboardMetrics() {
  const row = await db().dashboardMetrics.findUnique({ where: { id: 1 } });
  return { testCoverage: row?.testCoverage ?? null, testCoverageDate: day(row?.testCoverageDate) };
}

export async function saveDashboardMetrics(input: z.output<typeof dashboardMetricsSchema>) {
  const data = {
    testCoverage: input.testCoverage,
    testCoverageDate: input.testCoverageDate ? new Date(input.testCoverageDate) : null,
  };
  await db().dashboardMetrics.upsert({ where: { id: 1 }, create: { id: 1, ...data }, update: data });
  return getDashboardMetrics();
}

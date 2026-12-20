import { afterEach, describe, expect, it, vi } from "vitest";
import { GET as uptime } from "@/app/api/cron/uptime/route";
import { distinctTech, periodStart, projectType, techDistribution, yearsBetween } from "@/config/dashboard";
import { NotConnected } from "@/server/errors";
import { parse } from "@/server/http";
import { projectSchema } from "@/server/schemas/content";
import { dashboardMetricsSchema } from "@/server/schemas/metrics";
import { getContributionWeeks, getGitHubYear } from "@/server/services/github";

afterEach(() => vi.unstubAllEnvs());

describe("tech stack", () => {
  it("counts a technology once, however it is written", () => {
    expect(distinctTech(["REST API", "REST APIs", "rest apis", "SQL Server", "MS SQL Server"]).size).toBe(2);
  });

  it("sorts technologies into categories and keeps unknown ones visible", () => {
    expect(techDistribution(["Node.js", "React", "Next.js", "Flutter", "Docker", "COBOL"])).toEqual([
      { name: "Backend", value: 1 },
      { name: "Frontend", value: 2 },
      { name: "Mobile", value: 1 },
      { name: "DevOps", value: 1 },
      { name: "Other", value: 1 },
    ]);
  });

  it("reads a project's type from its category", () => {
    expect(["Full-Stack", "mobile", "Robotics"].map(projectType)).toEqual(["Web", "Mobile", "Robotics"]);
  });
});

describe("years of experience", () => {
  it.each([
    ["2023 — Present", "2023-01-01"],
    ["Mar 2024 - Jan 2025", "2024-03-01"],
    ["September 2022 – 2024", "2022-09-01"],
  ])("reads the start of %s", (period, start) => {
    expect(periodStart(period)?.toISOString().slice(0, 10)).toBe(start);
  });

  it("does not guess when there is no year", () => {
    expect(periodStart("Present")).toBeNull();
  });

  it("counts full years only", () => {
    const from = new Date("2023-03-10");
    expect(yearsBetween(from, new Date("2026-03-09"))).toBe(2);
    expect(yearsBetween(from, new Date("2026-03-10"))).toBe(3);
  });
});

describe("sources", () => {
  it("says what is missing when GitHub is not set up", async () => {
    vi.stubEnv("GITHUB_USERNAME", "someone");
    vi.stubEnv("GITHUB_TOKEN", "");
    await expect(getGitHubYear()).rejects.toThrow(NotConnected);
    await expect(getContributionWeeks("someone")).rejects.toThrow(NotConnected);
  });

  it.each([
    ["", "Bearer "],
    ["right", undefined],
    ["right", "Bearer wrong"],
  ])("keeps the uptime job closed (secret %j, header %j)", async (secret, authorization) => {
    vi.stubEnv("CRON_SECRET", secret);
    const request = new Request("http://localhost/api/cron/uptime", {
      headers: authorization ? { authorization } : {},
    });
    expect((await uptime(request, { params: Promise.resolve({}) })).status).toBe(401);
  });
});

describe("what the admin can save", () => {
  it.each([-1, 101, "80"])("refuses %j as test coverage", (testCoverage) => {
    expect(() => parse(dashboardMetricsSchema, { testCoverage, testCoverageDate: null })).toThrow();
  });

  it("accepts coverage with a date, or none", () => {
    const value = { testCoverage: 81.5, testCoverageDate: "2026-12-20" };
    expect(parse(dashboardMetricsSchema, value)).toEqual(value);
    expect(() => parse(dashboardMetricsSchema, { testCoverage: null, testCoverageDate: null })).not.toThrow();
  });

  it("only takes a known project status", () => {
    const edit = projectSchema.partial();
    expect(parse(edit, { status: "DEPLOYED" })).toEqual({ status: "DEPLOYED" });
    expect(() => parse(edit, { status: "DONE" })).toThrow();
  });
});

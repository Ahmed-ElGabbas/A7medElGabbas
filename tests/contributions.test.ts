import { describe, expect, it } from "vitest";
import { describeDay, gitHubUsername, monthLabels, type ContributionWeek } from "@/lib/contributions";

const weeksFrom = (start: string, count: number): ContributionWeek[] =>
  Array.from({ length: count }, (_, week) =>
    Array.from({ length: 7 }, (_, day) => {
      const date = new Date(start);
      date.setUTCDate(date.getUTCDate() + week * 7 + day);
      return { date: date.toISOString().slice(0, 10), count: 0, level: 0 as const };
    }),
  );

describe("GitHub activity", () => {
  it.each([
    ["https://github.com/Ahmed-ElGabbas", "Ahmed-ElGabbas"],
    ["github.com/someone/", "someone"],
    ["https://www.github.com/someone?tab=repositories", "someone"],
    ["https://github.com/someone/repo", null],
    ["https://gitlab.com/someone", null],
    ["", null],
  ])("reads the user name in %j", (url, name) => {
    expect(gitHubUsername(url)).toBe(name);
  });

  it("describes a day", () => {
    const day = (count: number) => describeDay({ date: "2026-06-08", count, level: 1 });
    expect([day(11), day(1), day(0)]).toEqual([
      "11 contributions on Jun 8",
      "1 contribution on Jun 8",
      "No contributions on Jun 8",
    ]);
  });

  it("names each month once and leaves out one with no room", () => {
    // Starts in the last week of December, so January follows at once.
    expect(monthLabels(weeksFrom("2025-12-28", 8))).toEqual([
      { week: 1, name: "Jan" },
      { week: 5, name: "Feb" },
    ]);
  });
});

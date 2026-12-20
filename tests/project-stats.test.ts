import { describe, expect, it } from "vitest";
import { projectStats } from "@/lib/project-stats";

const project = (category: string, ...technologies: string[]) => ({ category, technologies });

describe("projects in numbers", () => {
  it("counts projects, kinds and tools however they are written", () => {
    const stats = projectStats([
      project("Mobile", "Flutter", "Next.js"),
      project(" mobile ", "next.js ", "NEXT.JS", ""),
      project("Backend", "Go"),
    ]);
    expect(stats).toMatchObject({ projects: 3, kinds: 2, tools: 3 });
    expect(stats.mostUsed[0]).toEqual({ name: "Next.js", projects: 2 });
  });

  it("shows the four most used, ties in alphabetical order", () => {
    const { mostUsed } = projectStats([project("Web", "Vue", "Go", "CSS", "Ada", "Bun"), project("Web", "Vue")]);
    expect(mostUsed.map(({ name }) => name)).toEqual(["Vue", "Ada", "Bun", "CSS"]);
  });

  it("is all zero without projects or categories", () => {
    expect(projectStats([])).toEqual({ projects: 0, kinds: 0, tools: 0, mostUsed: [] });
    expect(projectStats([project("")]).kinds).toBe(0);
  });
});

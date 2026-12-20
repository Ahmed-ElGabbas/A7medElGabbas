import { techKey } from "@/config/dashboard";
import type { Project } from "@/lib/content";

const MOST_USED = 4;

/** The numbers above the projects, all counted from the list itself. */
export function projectStats(projects: Pick<Project, "category" | "technologies">[]) {
  const kinds = new Set(projects.map(({ category }) => category.trim().toLowerCase()).filter(Boolean));

  // By key, so "Next.js" and "next.js " are one tool, shown as first written.
  const tools = new Map<string, { name: string; projects: number }>();
  for (const { technologies } of projects) {
    const names = new Map(technologies.map((name) => [techKey(name), name.trim()]));
    names.delete("");
    for (const [key, name] of names) {
      const tool = tools.get(key) ?? { name, projects: 0 };
      tool.projects += 1;
      tools.set(key, tool);
    }
  }

  return {
    projects: projects.length,
    kinds: kinds.size,
    tools: tools.size,
    mostUsed: [...tools.values()]
      .sort((a, b) => b.projects - a.projects || a.name.localeCompare(b.name, "en"))
      .slice(0, MOST_USED),
  };
}

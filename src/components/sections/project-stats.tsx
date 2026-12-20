import { CountUp } from "@/components/ui/count-up";
import { Mark } from "@/components/ui/mark";
import type { Project } from "@/lib/content";
import { projectStats } from "@/lib/project-stats";

/** The strip between the heading and the first project. A number that is 0 is left out. */
export function ProjectStats({ projects }: { projects: Project[] }) {
  const { projects: built, kinds, tools, mostUsed } = projectStats(projects);
  const stats = [
    { value: built, label: [built === 1 ? "project" : "projects", "built"] },
    { value: kinds, label: [kinds === 1 ? "kind" : "kinds", "of work"] },
    { value: tools, label: [tools === 1 ? "tool" : "tools", "used"] },
  ].filter(({ value }) => value > 0);

  if (stats.length === 0) return null;

  return (
    <div className="mb-9 flex flex-col gap-x-10 gap-y-6 border-y border-border py-6 lg:flex-row lg:items-center lg:justify-between">
      <ul aria-label="Projects in numbers" className="grid grid-cols-2 gap-x-6 gap-y-5 sm:flex sm:gap-x-11">
        {stats.map(({ value, label: [first, rest] }, i) => {
          const number = <CountUp value={String(value).padStart(2, "0")} padded />;
          return (
            <li key={rest} className="flex items-center gap-3">
              <span className="text-[2.75rem] leading-[1.25] font-semibold tracking-[-0.05em]">
                {i === 0 ? <Mark>{number}</Mark> : number}
              </span>{" "}
              <span className="text-sm leading-[1.3] text-muted-foreground">
                {first} <br />
                {rest}
              </span>
            </li>
          );
        })}
      </ul>

      {mostUsed.length > 0 ? (
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-2.5">
          <p id="most-used" className="eyebrow">
            Used most
          </p>
          <ul aria-labelledby="most-used" className="flex flex-wrap gap-1.5">
            {mostUsed.map(({ name, projects: count }) => (
              <li
                key={name}
                className="rounded-full border border-border bg-wash px-3 py-[5px] font-mono text-xs leading-[1.125rem]"
              >
                {name} <span className="text-muted-foreground">×{count}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}

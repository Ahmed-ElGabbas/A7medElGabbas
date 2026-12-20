import { PROJECT_STATUS_LABELS, type ProjectStatus } from "@/lib/admin-api";
import { cn } from "@/lib/utils";

/**
 * The dots sit on the paper, where pale yellow is hard to see, so the marker
 * ones get an ink outline. An outline takes no room: the label never moves.
 */
const DOT: Record<ProjectStatus, string> = {
  DEPLOYED: "bg-live ring-4 ring-live/15",
  COMPLETED: "bg-marker outline outline-foreground",
  IN_PROGRESS:
    "bg-marker outline outline-foreground animate-[dot-pulse_2.2s_ease-out_infinite] motion-reduce:animate-none",
};

/** A project's status, on the site and in the admin: a dot and its name. */
export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-2.5 font-mono text-xs leading-[1.125rem] whitespace-nowrap text-soft",
        className,
      )}
    >
      <span aria-hidden="true" className={cn("size-[7px] shrink-0 rounded-full", DOT[status])} />
      {PROJECT_STATUS_LABELS[status]}
    </span>
  );
}

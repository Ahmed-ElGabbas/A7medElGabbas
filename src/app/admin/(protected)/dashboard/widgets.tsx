import { Suspense, type ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { CountUp } from "@/components/ui/count-up";
import { readSource } from "./source";
import { SourceNote } from "./source-note";

type Read<T> = () => Promise<T | null>;

/** Reads a source, then draws it or says why it cannot. */
async function Load<T>({ read, empty, draw }: { read: Read<T>; empty: string; draw: (data: T) => ReactNode }) {
  const source = await readSource(read);
  return source.state === "ready" ? draw(source.data) : <SourceNote source={source} empty={empty} />;
}

export function Skeleton({ className }: { className: string }) {
  return (
    <div role="status" className={`animate-pulse rounded-lg bg-wash ${className}`}>
      <span className="sr-only">Loading</span>
    </div>
  );
}

interface NumberWidget<T> {
  icon: LucideIcon;
  label: string;
  read: Read<T>;
  empty: string;
  show: (data: T) => { value: string; unit?: string; note: string; tag?: string };
}

/** One of the four big numbers. */
export function KpiCard<T>({ icon: Icon, label, read, empty, show }: NumberWidget<T>) {
  return (
    <section aria-label={label} className="panel flex flex-col p-5">
      <h2 className="eyebrow mb-5 flex items-start justify-between gap-3 text-foreground">
        {label}
        <Icon className="size-5 shrink-0 text-muted-foreground" strokeWidth={1.5} aria-hidden />
      </h2>
      <Suspense fallback={<Skeleton className="h-20" />}>
        <Load
          read={read}
          empty={empty}
          draw={(data) => {
            const { value, unit, note } = show(data);
            return (
              <>
                <p className="text-[clamp(2.75rem,5vw,4rem)] leading-none font-semibold tracking-[-0.055em]">
                  <CountUp value={value} />
                  {unit ? <span className="ml-1.5 text-xl tracking-[-0.03em]">{unit}</span> : null}
                </p>
                <p className="mt-3 text-sm text-muted-foreground">{note}</p>
              </>
            );
          }}
        />
      </Suspense>
    </section>
  );
}

/** One of the three smaller numbers. */
export function StatBadge<T>({ icon: Icon, label, read, empty, show }: NumberWidget<T>) {
  return (
    <section aria-label={label} className="panel p-4">
      <h2 className="eyebrow mb-3 flex items-center gap-2">
        <Icon className="size-4 shrink-0" strokeWidth={1.75} aria-hidden />
        {label}
      </h2>
      <Suspense fallback={<Skeleton className="h-14" />}>
        <Load
          read={read}
          empty={empty}
          draw={(data) => {
            const { value, note, tag } = show(data);
            return (
              <>
                <p className="flex items-center gap-3 text-[1.75rem] leading-none font-semibold tracking-[-0.045em] tabular-nums">
                  {value}
                  {tag ? (
                    <span className="rounded-full border border-input px-2 py-1 text-xs leading-none font-medium tracking-normal">
                      {tag}
                    </span>
                  ) : null}
                </p>
                <p className="mt-2 text-[0.8125rem] text-muted-foreground">{note}</p>
              </>
            );
          }}
        />
      </Suspense>
    </section>
  );
}

/** A titled panel around a chart. */
export function ChartPanel<T>({
  title,
  note,
  height,
  read,
  empty,
  draw,
}: {
  title: string;
  note: string;
  /** Height of the skeleton, so the page does not jump when the chart arrives. */
  height: string;
  read: Read<T>;
  empty: string;
  draw: (data: T) => ReactNode;
}) {
  return (
    <section aria-label={title} className="panel min-w-0 p-5 sm:p-6">
      <h2 className="text-xl font-semibold tracking-[-0.03em]">{title}</h2>
      <p className="mt-1 mb-5 text-sm text-muted-foreground">{note}</p>
      <Suspense fallback={<Skeleton className={height} />}>
        <Load read={read} empty={empty} draw={draw} />
      </Suspense>
    </section>
  );
}

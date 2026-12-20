"use client";

import { memo, useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { VIEWPORT } from "@/components/ui/motion";
import { describeDay, monthLabels, weekday, type ContributionWeek } from "@/lib/contributions";

/** How far each arrow key moves: a day down the column, or a week along the row. */
const STEPS: Record<string, number> = { ArrowUp: -1, ArrowDown: 1, ArrowLeft: -7, ArrowRight: 7 };

// One column per week, sharing the card's width, so a year fits with no
// scrollbar. Below 640px the squares would get too small: `heat-grid` then
// keeps a minimum width and the card scrolls. The scroller runs right to left
// and its contents left to right, so it opens on the latest weeks.
const SCROLLER = "heat-scroll @container [direction:rtl]";
// Side padding only where it scrolls: elsewhere every pixel goes to the squares.
const GRID = "heat-grid pt-1 pb-2 max-sm:px-1 [direction:ltr]";
const COLUMNS = "grid grid-cols-[repeat(var(--weeks),minmax(0,1fr))] gap-(--gap)";
const WEEK = "grid grid-rows-7 gap-(--gap)";
const SQUARE = "heat aspect-square w-full rounded-[22%]";

/** The number of weeks, for the grid's columns. */
const columns = (weeks: number) => ({ "--weeks": weeks }) as React.CSSProperties;

interface Tip {
  text: string;
  x: number;
  y: number;
}

/**
 * The squares. Hover, tap or focus one to read its day. The whole grid is one
 * stop for the Tab key; the arrow keys, Home and End move inside it.
 */
export function ContributionHeatmap({ weeks }: { weeks: ContributionWeek[] }) {
  const root = useRef<HTMLDivElement>(null);
  const shown = useRef<HTMLElement | null>(null);
  const bubble = useRef<HTMLSpanElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  // Kept inside the card at both ends, by its real width, before it is painted
  useLayoutEffect(() => {
    const el = bubble.current;
    if (!tip || !el || !root.current) return;
    const half = el.offsetWidth / 2;
    el.style.left = `${Math.max(half, Math.min(tip.x, root.current.clientWidth - half))}px`;
  }, [tip]);

  function show(target: EventTarget | null) {
    const square = target instanceof Element ? target.closest<HTMLElement>("[data-day]") : null;
    if (!square || !root.current) return;
    shown.current = square;
    const box = root.current.getBoundingClientRect();
    const { left, width, top } = square.getBoundingClientRect();
    setTip({
      text: square.getAttribute("aria-label") ?? "",
      x: left + width / 2 - box.left,
      y: top - box.top,
    });
  }

  function hide() {
    shown.current = null;
    setTip(null);
  }

  return (
    <div
      ref={root}
      className="relative"
      onPointerOver={(event) => show(event.target)}
      onPointerLeave={hide}
      onFocus={(event) => show(event.target)}
      onClick={(event) => show(event.target)}
      onBlur={hide}
      onKeyDown={(event) => event.key === "Escape" && hide()}
    >
      <div className={SCROLLER} onScroll={() => show(shown.current)}>
        <Squares weeks={weeks} />
      </div>

      {tip ? (
        <span
          ref={bubble}
          aria-hidden="true"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md bg-foreground px-2.5 py-1 font-mono text-xs whitespace-nowrap text-background"
          style={{ left: tip.x, top: tip.y - 6 }}
        >
          {tip.text}
        </span>
      ) : null}
    </div>
  );
}

/** Apart from the tooltip, so moving the pointer does not draw 365 squares again. */
const Squares = memo(function Squares({ weeks }: { weeks: ContributionWeek[] }) {
  const calm = useReducedMotion();
  const total = weeks.reduce((sum, week) => sum + week.length, 0);
  // The one square the Tab key lands on
  const [current, setCurrent] = useState(total - 1);
  const starts: number[] = [];
  weeks.reduce((sum, week) => (starts.push(sum), sum + week.length), 0);

  function move(event: React.KeyboardEvent<HTMLDivElement>) {
    const edge = { Home: 0, End: total - 1 }[event.key];
    const to = edge ?? current + (STEPS[event.key] ?? NaN);
    if (Number.isNaN(to)) return;
    event.preventDefault();
    event.currentTarget.querySelector<HTMLElement>(`[data-day="${to}"]`)?.focus();
  }

  return (
    <div className={GRID} style={columns(weeks.length)}>
      {/* On the same columns as the squares. A name may run past its column but
          never off the card: the last one is at least two weeks from the end. */}
      <div aria-hidden="true" className={`${COLUMNS} heat-months mb-2 font-mono leading-[1.45] text-muted-foreground`}>
        {monthLabels(weeks).map(({ week, name }) => (
          <span key={week} className="whitespace-nowrap" style={{ gridColumnStart: week + 1, gridRowStart: 1 }}>
            {name}
          </span>
        ))}
      </div>

      <motion.div
        role="group"
        aria-label="GitHub contributions per day over the last 12 months. Use the arrow keys to move between days."
        className={COLUMNS}
        initial="hidden"
        whileInView="shown"
        viewport={VIEWPORT}
        transition={{ staggerChildren: calm ? 0 : 0.012 }}
        onKeyDown={move}
      >
        {weeks.map((week, w) => (
          <motion.div
            key={week[0].date}
            className={WEEK}
            variants={{ hidden: { opacity: 0 }, shown: { opacity: 1 } }}
            transition={{ duration: calm ? 0 : 0.4 }}
          >
            {week.map((day, d) => {
              const index = starts[w] + d;
              return (
                <button
                  key={day.date}
                  type="button"
                  data-day={index}
                  data-level={day.level}
                  aria-label={describeDay(day)}
                  tabIndex={index === current ? 0 : -1}
                  onFocus={() => setCurrent(index)}
                  className={`${SQUARE} cursor-default transition-transform duration-150 motion-safe:hover:scale-125`}
                  style={{ gridRowStart: weekday(day.date) + 1 }}
                />
              );
            })}
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
});

/** The same size as the real thing, so nothing moves when it arrives. */
export function HeatmapSkeleton() {
  return (
    <div role="status" aria-label="Loading GitHub activity">
      <div aria-hidden="true" className={SCROLLER}>
        <div className={`${GRID} animate-pulse motion-reduce:animate-none`} style={columns(53)}>
          <div className="mb-2 h-4" />
          <div className={COLUMNS}>
            {Array.from({ length: 53 }, (_, week) => (
              <div key={week} className={WEEK}>
                {Array.from({ length: 7 }, (_, day) => (
                  <i key={day} data-level={0} className={SQUARE} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="mt-5 h-5 w-56 max-w-full animate-pulse rounded-sm bg-wash motion-reduce:animate-none" />
    </div>
  );
}

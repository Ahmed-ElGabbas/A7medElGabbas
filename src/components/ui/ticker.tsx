"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { TickerSkill } from "@/lib/content";

/**
 * The belt: a slow marquee of skills. Takes labels as a prop rather than
 * importing tickerSkills, because the list is editable from the admin.
 *
 * - size "lg" (default): outlined display type with every third word filled.
 *   Used once, closing the hero.
 * - size "sm": mono labels split by small orange squares, for quieter joins
 *   further down the page.
 *
 * The list is duplicated so the x animation can loop seamlessly from 0% to -50%.
 * It is texture, not content (hence aria-hidden): every label also appears in
 * the Skills section.
 */
export function Ticker({ items, size = "lg" }: { items: TickerSkill[]; size?: "lg" | "sm" }) {
  const reduceMotion = useReducedMotion();
  const labels = items.map((item) => item.label);

  if (labels.length === 0) return null;

  const large = size === "lg";

  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden border-y border-border ${large ? "py-6" : "py-4"}`}
    >
      <motion.div
        className="flex w-max whitespace-nowrap"
        animate={reduceMotion ? undefined : { x: ["0%", "-50%"] }}
        transition={{
          x: { repeat: Infinity, repeatType: "loop", duration: 36, ease: "linear" },
        }}
      >
        {[...labels, ...labels].map((label, i) => (
          <span
            // Half the entries are duplicates of the first half, so the index
            // (not the label) is the only stable key here.
            key={i}
            className={
              large
                ? "ag-belt-item display-lg"
                : "eyebrow inline-flex items-center text-muted-foreground after:mx-6 after:size-1.5 after:bg-primary after:content-['']"
            }
          >
            {label}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

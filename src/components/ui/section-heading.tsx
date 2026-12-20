"use client";

import { motion } from "framer-motion";
import { EASE, VIEWPORT } from "./motion";
import { PenArrow, PenNote } from "./pen";
import { cn } from "@/lib/utils";

interface SectionHeadingProps {
  index: string;
  label: string;
  title: string;
  /** Shown as the handwritten note beside the heading. Keep it short. */
  subtitle?: string;
  /** Extra mono caption on the right of the label row, e.g. "06 projects". */
  meta?: string;
  className?: string;
}

/**
 * Opens every section: an ink rule, "04 / PORTFOLIO" in mono, the title at
 * poster size rising from behind a mask, and the section's subtitle as a pen
 * note. Every part is edited in the admin under Navigation > Section headings.
 */
export function SectionHeading({ index, label, title, subtitle, meta, className }: SectionHeadingProps) {
  const caption = [index, label].filter(Boolean).join(" / ");

  return (
    <div className={cn("mb-12 border-t border-foreground pt-5 md:mb-16", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-1">
        <p className="eyebrow">{caption}</p>
        {meta ? <p className="eyebrow">{meta}</p> : null}
      </div>

      {/* Two fixed columns from lg up, so the note sits on the right at the foot
          of the title however long the title is. Below lg it goes underneath. */}
      <div className="mt-10 grid gap-x-12 gap-y-6 md:mt-14 lg:grid-cols-[minmax(0,1fr)_23rem] lg:items-end">
        {/* The h2 is what gets observed: the span starts clipped, so on its own
            it would never count as in view. */}
        <motion.h2
          initial="hidden"
          whileInView="shown"
          viewport={VIEWPORT}
          className="display overflow-hidden pb-[0.08em]"
        >
          <motion.span
            className="block"
            variants={{ hidden: { y: "110%" }, shown: { y: 0 } }}
            transition={{ duration: 1, ease: EASE }}
          >
            {title}
          </motion.span>
        </motion.h2>

        {subtitle ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={VIEWPORT}
            transition={{ duration: 0.8, ease: EASE, delay: 0.25 }}
            className="flex max-w-md items-start gap-1.5 lg:pb-3"
          >
            <PenArrow to="down-left" className="mt-2 hidden lg:block" />
            <PenNote>{subtitle}</PenNote>
          </motion.div>
        ) : null}
      </div>
    </div>
  );
}

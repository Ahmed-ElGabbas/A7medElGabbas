"use client";

import { motion } from "framer-motion";

interface SectionHeadingProps {
  index: string;
  label: string;
  title: string;
  subtitle?: string;
}

const EASE = [0.16, 1, 0.3, 1] as const;
const viewport = { once: true, margin: "-100px" } as const;

/**
 * Opens every section: "02 / ABOUT" in the mono eyebrow, the title at poster
 * size (uppercase and condensed, so keep titles short), then an optional lede.
 */
export function SectionHeading({ index, label, title, subtitle }: SectionHeadingProps) {
  return (
    <div className="mb-12 md:mb-16">
      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={viewport}
        transition={{ duration: 0.9, ease: EASE }}
        className="eyebrow mb-6 flex items-center gap-3 text-muted-foreground"
      >
        <span className="text-accent-ink">{index}</span>
        <span aria-hidden="true" className="text-input">/</span>
        {label}
      </motion.p>
      {/* The title punches up from behind a mask. The h2 is what gets observed:
          the span starts fully clipped, so on its own it would never count as in view. */}
      <motion.h2
        initial="hidden"
        whileInView="shown"
        viewport={viewport}
        className="display-lg overflow-hidden pt-[0.05em] text-foreground"
      >
        <motion.span
          className="block"
          variants={{ hidden: { y: "110%" }, shown: { y: 0 } }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.08 }}
        >
          {title}
        </motion.span>
      </motion.h2>
      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={viewport}
          transition={{ duration: 0.9, ease: EASE, delay: 0.24 }}
          className="mt-6 max-w-[35rem] text-lg leading-normal text-muted-foreground md:text-xl"
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}

"use client";

import { motion } from "framer-motion";
import { EASE } from "./motion";
import { cn } from "@/lib/utils";

const wipe = {
  initial: { clipPath: "inset(0 100% 0 0)" },
  whileInView: { clipPath: "inset(0 0% 0 0)" },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.8, ease: EASE, delay: 0.6 },
} as const;

/** A hand-drawn loop around a word or number. Decoration: hidden from readers. */
export function PenCircle({ children }: { children: React.ReactNode }) {
  return (
    <span className="relative inline-block whitespace-nowrap">
      {children}
      <motion.svg
        {...wipe}
        aria-hidden="true"
        viewBox="0 0 200 60"
        preserveAspectRatio="none"
        className="pen-ink pointer-events-none absolute -left-3 -top-1.5 h-[calc(100%+0.75rem)] w-[calc(100%+1.5rem)] overflow-visible"
      >
        <path d="M14,34 C6,14 52,5 104,5 C160,5 197,15 194,32 C191,50 140,57 94,56 C44,55 8,50 10,30 C11,20 30,12 48,10" />
      </motion.svg>
    </span>
  );
}

const ARROWS = {
  "down-left": ["M52,6 C34,2 14,12 6,32", "M6,32 L7,18 M6,32 L19,27"],
  "down-right": ["M4,6 C22,2 42,12 50,32", "M50,32 L37,27 M50,32 L49,18"],
  "up-right": ["M4,34 C22,36 40,26 48,8", "M48,8 L36,13 M48,8 L49,22"],
} as const;

export function PenArrow({
  to = "down-left",
  className,
}: {
  to?: keyof typeof ARROWS;
  className?: string;
}) {
  const [curve, head] = ARROWS[to];
  return (
    <motion.svg
      {...wipe}
      aria-hidden="true"
      width="56"
      height="40"
      viewBox="0 0 56 40"
      className={cn("pen-ink shrink-0", className)}
    >
      <path d={curve} />
      <path d={head} />
    </motion.svg>
  );
}

/** The hand-drawn star that marks featured work. */
export function PenStar({ size = 22, className }: { size?: number; className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 18 18"
      className={cn("pen-ink shrink-0", className)}
    >
      <path d="M9,1.5 L11,7 L16.5,7 L12,10.5 L13.8,16 L9,12.6 L4.2,16 L6,10.5 L1.5,7 L7,7 Z" />
    </svg>
  );
}

/** A handwritten note, tilted a degree or two. It states a fact from the page. */
export function PenNote({
  children,
  className,
  tilt = -1.5,
}: {
  children: React.ReactNode;
  className?: string;
  tilt?: number;
}) {
  return (
    <p className={cn("pen", className)} style={{ transform: `rotate(${tilt}deg)` }}>
      {children}
    </p>
  );
}

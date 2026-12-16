"use client";

import { MotionConfig } from "framer-motion";

/** One place that makes every framer-motion animation honour reduced motion. */
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

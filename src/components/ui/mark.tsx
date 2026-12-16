"use client";

import { motion } from "framer-motion";
import { EASE } from "./motion";
import { cn } from "@/lib/utils";

/**
 * The marker: a yellow highlight that swipes in from the left the first time it
 * scrolls into view. Text on it is always dark, in both themes.
 */
export function Mark({
  children,
  className,
  delay = 0.2,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  return (
    <motion.span
      initial={{ backgroundSize: "0% 100%" }}
      whileInView={{ backgroundSize: "100% 100%" }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.9, ease: EASE, delay }}
      className={cn(
        "rounded-[0.08em] bg-no-repeat px-[0.12em] text-marker-foreground [-webkit-box-decoration-break:clone] [box-decoration-break:clone]",
        className,
      )}
      // The starting size is also set as a plain style: inside an AnimatePresence
      // with initial={false} the `initial` prop is skipped, and "auto" cannot be
      // animated from.
      style={{ backgroundImage: "linear-gradient(var(--marker), var(--marker))", backgroundSize: "0% 100%" }}
    >
      {children}
    </motion.span>
  );
}

"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { scrollToTarget } from "@/components/ui/smooth-scroll";
import { cn } from "@/lib/utils";

/**
 * A round button whose ring fills as the page is read, so it shows how far
 * down you are as well as taking you back up. The arrow leaves through the top
 * and a second one follows it in on hover.
 *
 * - "footer": large, sits in the footer next to the words.
 * - "float": small, fixed bottom-right, appears after the first screen.
 */
export function BackToTop({ variant = "footer" }: { variant?: "footer" | "float" }) {
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24, mass: 0.4 });
  const [visible, setVisible] = useState(variant === "footer");

  useEffect(() => {
    if (variant !== "float") return;
    // Hidden on the first screen, and again near the bottom where the footer
    // has its own large one.
    const onScroll = () => {
      const left = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
      setVisible(window.scrollY > 700 && left > 520);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [variant]);

  const large = variant === "footer";
  const icon = large ? 30 : 18;

  const button = (
    <motion.button
      type="button"
      onClick={() => scrollToTarget(0)}
      aria-label="Back to top"
      initial={large ? false : { opacity: 0, scale: 0.6, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.6, y: 12 }}
      whileTap={{ scale: 0.94 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "group relative flex shrink-0 items-center justify-center rounded-full bg-marker text-marker-foreground",
        large ? "size-24 sm:size-32" : "fixed bottom-6 right-6 z-40 size-12",
      )}
    >
      <svg aria-hidden="true" viewBox="0 0 100 100" className="absolute inset-0 size-full -rotate-90">
        <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth={large ? 1 : 2} opacity="0.25" />
        <motion.circle
          cx="50"
          cy="50"
          r="47"
          fill="none"
          stroke="currentColor"
          strokeWidth={large ? 2.5 : 4}
          strokeLinecap="round"
          style={{ pathLength: progress }}
        />
      </svg>
      <span className="relative block overflow-hidden" style={{ height: icon, width: icon }}>
        <span className="flex flex-col transition-transform duration-500 ease-[cubic-bezier(0.2,0.8,0.2,1)] group-hover:-translate-y-1/2">
          <ArrowUp size={icon} strokeWidth={1.5} />
          <ArrowUp size={icon} strokeWidth={1.5} />
        </span>
      </span>
    </motion.button>
  );

  if (large) return button;
  return <AnimatePresence>{visible ? button : null}</AnimatePresence>;
}

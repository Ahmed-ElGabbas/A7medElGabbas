"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

let lenis: Lenis | null = null;

const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Scroll to a section ("#contact") or a position (0 for the top). Goes through
 * Lenis when it is running; otherwise the browser does it, and jumps instead
 * of gliding for visitors who asked for less motion.
 */
export function scrollToTarget(target: string | number) {
  if (lenis) {
    lenis.scrollTo(target);
    return;
  }
  const behavior = calm() ? "auto" : "smooth";
  if (typeof target === "number") window.scrollTo({ top: target, behavior });
  else document.querySelector(target)?.scrollIntoView({ behavior, block: "start" });
}

/**
 * Eased wheel scrolling for the public pages. Rendered by those pages only, so
 * the admin keeps the browser's own scrolling. Not started at all under
 * reduced motion. Anything that scrolls on its own (a dialog, the mobile menu)
 * opts out with `data-lenis-prevent`.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (calm()) return;
    lenis = new Lenis({ autoRaf: true, anchors: true });
    return () => {
      lenis?.destroy();
      lenis = null;
    };
  }, []);

  return null;
}

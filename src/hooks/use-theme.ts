"use client";

import { useCallback, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const THEME_KEY = "theme";
const EVENT = "themechange";

/**
 * The class on <html> is the truth: the server renders the site's default
 * theme there and the script in layout.tsx lays a stored choice over it.
 */
function read(): Theme {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

function subscribe(callback: () => void) {
  // Another tab switched: follow it.
  const onStorage = (event: StorageEvent) => {
    if (event.key !== THEME_KEY || !event.newValue) return;
    document.documentElement.classList.toggle("dark", event.newValue === "dark");
    callback();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(EVENT, callback);
  };
}

function apply(next: Theme) {
  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch {
    /* private mode: the class below still switches this tab */
  }
  document.documentElement.classList.toggle("dark", next === "dark");
  window.dispatchEvent(new Event(EVENT));
}

/**
 * The default theme is set in the admin (Site config); a visitor's own choice
 * is stored and wins (layout.tsx applies it before paint). The switch is revealed as a circle growing from the button where the
 * browser supports view transitions and the visitor has not asked for less motion.
 */
export function useTheme() {
  const theme = useSyncExternalStore<Theme>(subscribe, read, () => "light");

  const toggle = useCallback((origin?: { x: number; y: number }) => {
    const next: Theme = read() === "dark" ? "light" : "dark";
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!origin || calm || typeof document.startViewTransition !== "function") {
      apply(next);
      return;
    }

    const radius = Math.hypot(
      Math.max(origin.x, window.innerWidth - origin.x),
      Math.max(origin.y, window.innerHeight - origin.y),
    );

    document.documentElement.classList.add("theme-switching");
    const transition = document.startViewTransition(() => apply(next));
    void transition.ready.then(() => {
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${origin.x}px ${origin.y}px)`,
            `circle(${radius}px at ${origin.x}px ${origin.y}px)`,
          ],
        },
        { duration: 550, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)", pseudoElement: "::view-transition-new(root)" },
      );
    });
    void transition.finished.finally(() =>
      document.documentElement.classList.remove("theme-switching"),
    );
  }, []);

  return { theme, toggle };
}

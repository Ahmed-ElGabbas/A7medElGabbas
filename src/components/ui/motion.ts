/** Marker Signature motion: one curve, entrances play once. */
export const EASE = [0.2, 0.8, 0.2, 1] as const;

export const VIEWPORT = { once: true, margin: "-80px" } as const;

/** Fade up 24px. Spread onto a motion element: <motion.div {...rise(0.1)} /> */
export const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: VIEWPORT,
  transition: { duration: 0.9, ease: EASE, delay },
});

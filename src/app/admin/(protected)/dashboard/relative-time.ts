/**
 * Coarse "time since" label.
 *
 * Hand-rolled rather than `Intl.RelativeTimeFormat` so the output is identical
 * on the server and in the browser: a locale-formatted string would differ
 * between the SSR pass and hydration and trip a mismatch warning.
 */
export function relativeTime(iso: string): string {
  const then = Date.parse(iso);
  if (Number.isNaN(then)) return "";

  const seconds = Math.round((Date.now() - then) / 1000);
  if (seconds < 60) return "just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  const weeks = Math.floor(days / 7);
  if (weeks < 6) return `${weeks}w ago`;

  /// Past a month an exact relative offset stops being useful; the ISO date is
  /// unambiguous and needs no locale.
  return iso.slice(0, 10);
}

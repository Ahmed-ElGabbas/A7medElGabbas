/** One day of the GitHub calendar. `level` runs from 0 (nothing) to 4 (busiest). */
export interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

/** Weeks run Sunday to Saturday. The first and the last can be shorter. */
export type ContributionWeek = ContributionDay[];

/** "Ahmed-ElGabbas" from "https://github.com/Ahmed-ElGabbas", or null when it is no profile link. */
export function gitHubUsername(url: string): string | null {
  return /^(?:https?:\/\/)?(?:www\.)?github\.com\/([a-z\d](?:[a-z\d-]{0,38}))\/?(?:[?#].*)?$/i.exec(url.trim())?.[1] ?? null;
}

// The dates have no time, so they are read and written in UTC: in any other
// zone they could slip to the day before.
const format = (date: string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("en-US", { ...options, timeZone: "UTC" }).format(new Date(date));

export const weekday = (date: string) => new Date(date).getUTCDay();

/** "11 contributions on Jun 8" */
export function describeDay({ date, count }: ContributionDay): string {
  const amount = count === 0 ? "No contributions" : `${count} ${count === 1 ? "contribution" : "contributions"}`;
  return `${amount} on ${format(date, { month: "short", day: "numeric" })}`;
}

/**
 * The month names above the grid, each over the first week that starts in it.
 * One that would run into the next name is left out.
 */
export function monthLabels(weeks: ContributionWeek[]): { week: number; name: string }[] {
  const names = weeks.map((week) => format(week[0].date, { month: "short" }));
  return names
    .flatMap((name, week) => (name === names[week - 1] ? [] : [{ week, name }]))
    .filter(({ week }, i, all) => (all[i + 1]?.week ?? weeks.length) - week >= 2);
}

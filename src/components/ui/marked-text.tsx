import { Mark } from "./mark";

const PATTERN = /==(.+?)==/g;

/** "it is about ==managing complexity==" without the markers, for meta tags. */
export function stripMarks(text: string): string {
  return text.replace(PATTERN, "$1");
}

/**
 * Lets the admin choose what the marker highlights: any text wrapped in
 * ==double equals== is struck with the yellow marker. Used for the about
 * statement, the quote and the hero headline.
 */
export function MarkedText({ text }: { text: string }) {
  const parts = text.split(PATTERN);
  // split() with one capture group alternates plain, marked, plain, marked...
  return (
    <>
      {parts.map((part, i) => (i % 2 === 1 ? <Mark key={i}>{part}</Mark> : part))}
    </>
  );
}

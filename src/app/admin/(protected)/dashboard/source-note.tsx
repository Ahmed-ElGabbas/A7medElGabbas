/** What a widget has to show: its data, or the reason there is none. */
export type Source<T> =
  | { state: "ready"; data: T }
  | { state: "empty" }
  | { state: "off"; hint: string }
  | { state: "error" };

/** Stands where the number or the chart would be, and says why it is not there. */
export function SourceNote({
  source,
  empty,
}: {
  source: Exclude<Source<unknown>, { state: "ready" }>;
  empty: string;
}) {
  const [title, text] =
    source.state === "off"
      ? ["Not connected", source.hint]
      : source.state === "error"
        ? ["Could not load", "The rest of the dashboard still works. Reload to try again."]
        : ["No data yet", empty];

  return (
    <div role="status" className="rounded-lg bg-wash px-4 py-3">
      <p className={`text-sm font-semibold ${source.state === "error" ? "text-destructive" : ""}`}>{title}</p>
      <p className="mt-0.5 text-[0.8125rem] leading-snug break-words text-muted-foreground">{text}</p>
    </div>
  );
}

import type { TickerSkill } from "@/lib/content";

/**
 * The belt: a slow line of skills between two ink rules, every third one
 * marked. Takes labels as a prop because the list is editable from the admin.
 *
 * The list is rendered twice so the CSS animation can loop from 0 to -50%.
 * It is texture, not content (aria-hidden): every label also appears in the
 * Skills section. It pauses on hover and stops under reduced motion.
 */
export function Ticker({ items }: { items: TickerSkill[] }) {
  if (items.length === 0) return null;

  const row = (
    <div>
      {items.map((item, i) => (
        <span key={item.id} className="contents">
          <span className={i % 3 === 2 ? "mark" : undefined}>{item.label}</span>
          <i />
        </span>
      ))}
    </div>
  );

  return (
    <div aria-hidden="true" className="overflow-hidden border-y border-foreground">
      <div className="belt">
        {row}
        {row}
      </div>
    </div>
  );
}

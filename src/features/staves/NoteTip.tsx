import { Story } from "../../model/story.ts";
import type { StaveChart, StaveNote } from "../../model/staves.ts";
import { roleName } from "../../model/thread.ts";
import { useStory } from "../../state/useProject.ts";
import { intensityText } from "./intensityText.ts";
import styles from "./Staves.module.css";

const WIDTH = 200;
/** With less room than this above the note, the details go below it. */
const ROOM = 100;
const GAP = 16;

/** What there is to know about a note, beside it. */
export function NoteTip({ note, chart }: { note: StaveNote; chart: StaveChart }) {
  const place = new Story(useStory()).order.places().get(note.cardId);
  const { card } = chart.columns[note.column];
  const { x, y, thread, role, title } = note;
  const others = chart.staves
    .filter((s) => s.name !== thread && s.notes.some((n) => n.cardId === note.cardId))
    .map((s) => s.name);
  const isBelow = y < ROOM;
  return (
    <div
      className={styles.tip}
      role="tooltip"
      data-below={isBelow}
      style={{
        width: WIDTH,
        left: Math.max(4, Math.min(x - WIDTH / 2, chart.width - WIDTH - 4)),
        top: isBelow ? y + GAP : y - GAP,
      }}
    >
      <strong>{title || "Untitled"}</strong>
      <span>
        {place?.chapter} · {card.act ? "Scenes" : "Unplaced"}
      </span>
      <span>
        {thread} · {roleName(role)} · {intensityText(note)}
      </span>
      {others.length > 0 && <span>Also: {others.join(", ")}</span>}
    </div>
  );
}

import type { PointerEvent } from "react";
import type { Stave, StaveNote } from "../../model/staves.ts";
import { roleName, THREAD_ROLES } from "../../model/thread.ts";
import type { Card } from "../../model/types.ts";
import { onLongPress } from "../../ui/onLongPress.ts";
import { useSceneTarget } from "../workspace/useSceneTarget.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import { intensityText } from "./intensityText.ts";
import styles from "./Staves.module.css";
import type { NoteDrag } from "./useNoteDrag.ts";
import type { NoteSelection } from "./useNoteSelection.ts";

/** Also the size of the ring around a chosen note. */
const REACH = 11;

/** How a note looks, by what its scene is to the thread. The rest are steps. */
const LOOKS = new Map([
  [THREAD_ROLES.first, { kind: "first", radius: 5 }],
  [THREAD_ROLES.last, { kind: "last", radius: 7 }],
]);
const STEP = { kind: "step", radius: 4.5 };

interface NoteProps {
  note: StaveNote;
  stave: Stave;
  card: Card;
  notes: NoteSelection;
  drag: NoteDrag;
  onPoint: (note: StaveNote | null) => void;
}

/** A scene in a thread, which can be chosen, opened, and moved up or down. */
export function Note({ note, stave, card, notes, drag, onPoint }: NoteProps) {
  const { filters } = useWorkspace();
  const target = useSceneTarget()(note.cardId);
  const own = notes.propsFor(note);
  const handle = drag.propsFor(note, stave);
  const { x, y, role, title, thread } = note;
  const { kind, radius } = LOOKS.get(role) ?? STEP;
  return (
    <g
      {...target}
      {...own}
      {...handle}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- SVG circles cannot be children of an HTML button.
      role="button"
      tabIndex={0}
      aria-label={`${title || "Untitled"}, ${thread}, ${roleName(role)}, ${intensityText(note)}`}
      className={styles.note}
      data-kind={kind}
      data-dimmed={filters.dims(card)}
      onPointerDown={(e: PointerEvent<SVGGElement>) => {
        handle.onPointerDown(e);
        onLongPress(e, (place) => {
          drag.cancel();
          notes.openMenu(note, place);
        });
      }}
      onClickCapture={(e) => {
        if (drag.isClick()) target.onClickCapture(e);
        else e.stopPropagation();
      }}
      onClick={(e) => {
        target.onClick();
        own.onClick(e);
      }}
      onContextMenu={(e) => {
        drag.cancel();
        own.onContextMenu(e);
      }}
      onMouseEnter={() => onPoint(note)}
      onMouseLeave={() => onPoint(null)}
      onFocus={() => onPoint(note)}
      onBlur={() => onPoint(null)}
    >
      <circle className={styles.reach} cx={x} cy={y} r={REACH} />
      <circle className={styles.dot} cx={x} cy={y} r={radius} />
      {kind === "last" && <circle className={styles.core} cx={x} cy={y} r="2.5" />}
    </g>
  );
}

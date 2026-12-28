import type { PointerEvent } from "react";
import type { Point } from "../../model/ideaPlaces.ts";
import type { IdeaData } from "../../model/types.ts";
import type { MenuPlace } from "../../ui/ContextMenu.tsx";
import { onLongPress } from "../../ui/onLongPress.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Ideas.module.css";
import { SketchThumb } from "./SketchThumb.tsx";
import type { CardDrag } from "./useCardDrag.ts";
import { useIdeaColours } from "./useIdeaColours.ts";

function CardFace({ idea }: { idea: IdeaData }) {
  return (
    <>
      <span className={styles.words}>{idea.text}</span>
      {idea.ink && <SketchThumb ink={idea.ink} />}
    </>
  );
}

interface IdeaCardProps {
  idea: IdeaData;
  place: Point;
  drag: CardDrag;
  onOpen: () => void;
  onMenu: (place: MenuPlace) => void;
}

/** An idea on the board, which can be chosen, dragged, and used from a menu. */
export function IdeaCard({ idea, place, drag, onOpen, onMenu }: IdeaCardProps) {
  const { ideas: selection, colours } = useWorkspace();
  const coloursOf = useIdeaColours();
  const handle = drag.propsFor(idea.id);
  const { x: left, y: top } = place;
  return (
    <button
      type="button"
      {...handle}
      className={styles.card}
      data-idea={idea.id}
      data-dragged={drag.dragged?.id === idea.id}
      aria-pressed={selection.ids.includes(idea.id)}
      aria-label={idea.text || "Idea without words"}
      style={{ ...coloursOf(idea), left, top }}
      onPointerDown={(e: PointerEvent<HTMLElement>) => {
        colours.follow();
        handle.onPointerDown(e);
        onLongPress(e, (at) => {
          drag.cancel();
          onMenu(at);
        });
      }}
      onClick={(e) => {
        // A press on a key is never the end of a drag.
        if (e.detail > 0 && !drag.isClick()) return;
        selection.click(idea.id, e);
        if (!e.shiftKey && !e.metaKey && !e.ctrlKey) onOpen();
      }}
      onContextMenu={(e) => {
        e.preventDefault();
        drag.cancel();
        onMenu({ x: e.clientX, y: e.clientY });
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") selection.clear();
      }}
    >
      <CardFace idea={idea} />
    </button>
  );
}

/** The card under the pointer. It isn't cut off at the edge of the board, as the card itself is. */
export function CardInHand({ idea, at }: { idea: IdeaData; at: Point }) {
  const coloursOf = useIdeaColours();
  return (
    <div
      className={`${styles.card} ${styles.inHand}`}
      aria-hidden
      style={{ ...coloursOf(idea), left: at.x, top: at.y }}
    >
      <CardFace idea={idea} />
    </div>
  );
}

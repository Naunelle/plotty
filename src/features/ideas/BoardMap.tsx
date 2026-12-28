import type { MouseEvent } from "react";
import { CARD, type Point, type Size } from "../../model/ideaPlaces.ts";
import type { IdeaData } from "../../model/types.ts";
import styles from "./Ideas.module.css";
import type { BoardView } from "./useBoardView.ts";
import { useIdeaColours } from "./useIdeaColours.ts";

const WIDTH = 140;
const LEAST_HEIGHT = 30;

interface BoardMapProps {
  view: BoardView;
  board: Size;
  cards: { idea: IdeaData; place: Point }[];
}

/** Shows the whole board and the part in view. A click goes there, and a key press one view on. */
export function BoardMap({ view, board, cards }: BoardMapProps) {
  const coloursOf = useIdeaColours();
  const { size, from, scrollTo } = view;
  const goTo = (e: MouseEvent) => {
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const isKey = e.detail === 0;
    const isAtEnd = from.x + size.w >= board.w - 1;
    if (isKey) scrollTo(isAtEnd ? 0 : from.x + size.w);
    else scrollTo(((e.clientX - left) / width) * board.w - size.w / 2);
  };
  return (
    <button
      type="button"
      className={styles.map}
      aria-label="Map of the board"
      title="Click to jump along the board"
      onClick={goTo}
    >
      <svg
        width={WIDTH}
        height={Math.max(LEAST_HEIGHT, Math.round((WIDTH * board.h) / board.w))}
        viewBox={`0 0 ${board.w} ${board.h}`}
        preserveAspectRatio="none"
        aria-hidden
      >
        {cards.map(({ idea, place }) => (
          <rect key={idea.id} {...place} width={CARD.w} height={CARD.h} style={coloursOf(idea)} />
        ))}
        <rect className={styles.seen} {...from} width={size.w} height={size.h} />
      </svg>
    </button>
  );
}

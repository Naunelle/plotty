/* The two ways to lay out the board of ideas. */
import {
  freeBoard,
  gridBoard,
  gridIndex,
  gridPlace,
  onBoard,
  reordered,
  type Point,
  type Size,
} from "./ideaPlaces.ts";
import type { Story } from "./story.ts";

/** A card that was let go of. */
interface Dropped {
  id: string;
  at: Point;
  /** The board it was dropped on, and the order of its cards. */
  board: Size;
  order: string[];
}

export interface BoardLayout {
  /** How large the board is, when this much of it can be seen. */
  size: (seen: Size, cards: Point[]) => Size;
  /** Where a card lies, which is the nth in order. */
  place: (card: Point, index: number) => Point;
  /** The order of the cards while one of them is held here. */
  order: (ids: string[], id: string, at: Point) => string[];
  drop: (story: Story, dropped: Dropped) => Story;
}

/** Cards lie where they are put, once that place is settled. The board has no left of 0. */
export const freeLayout = (settle: (at: Point) => Point): BoardLayout => ({
  size: freeBoard,
  place: ({ x, y }) => ({ x: Math.max(0, x), y: Math.max(0, y) }),
  order: (ids) => ids,
  drop: (story, { id, at, board }) =>
    story.ideas.place(new Map([[id, settle(onBoard(at, board))]])),
});

/** Cards fill rows, in the order of the story's ideas. */
export const gridLayout = (cols: number): BoardLayout => ({
  size: (seen, cards) => gridBoard(seen, cols, cards.length),
  place: (_, index) => gridPlace(index, cols),
  order: (ids, id, at) => reordered(ids, id, gridIndex(at, cols, ids.length)),
  drop: (story, { order }) => story.ideas.arrange(order),
});

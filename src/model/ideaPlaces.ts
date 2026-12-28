/* Where cards lie on the board of ideas. All sizes are in pixels. */

export interface Point {
  x: number;
  y: number;
}

export interface Size {
  w: number;
  h: number;
}

export const CARD: Size = { w: 132, h: 84 };
const GAP = 14;
const EDGE = 14;
/** From one place on the grid to the next. */
const STEP: Size = { w: CARD.w + GAP, h: CARD.h + GAP };

interface Cell {
  col: number;
  row: number;
}

const between = (low: number, value: number, high: number) => Math.max(low, Math.min(value, high));

const cellPlace = ({ col, row }: Cell): Point => ({
  x: EDGE + col * STEP.w,
  y: EDGE + row * STEP.h,
});

/** Where a point is on the grid, with fractions. */
const cellAt = ({ x, y }: Point): Cell => ({ col: (x - EDGE) / STEP.w, row: (y - EDGE) / STEP.h });

/** The first size that has room for this many columns and rows. */
const roomFor = ({ col, row }: Cell): Size => ({
  w: EDGE * 2 + col * STEP.w - GAP,
  h: EDGE * 2 + row * STEP.h - GAP,
});

const larger = (one: Size, other: Size): Size => ({
  w: Math.max(one.w, other.w),
  h: Math.max(one.h, other.h),
});

/** A free board is twice as wide as the part that can be seen, and has room for every card. */
export const freeBoard = (seen: Size, cards: Point[]): Size =>
  cards
    .map(({ x, y }) => ({ w: x + CARD.w, h: y + CARD.h }))
    .reduce(larger, { w: seen.w * 2, h: seen.h });

/** In a grid the board has room for the columns and rows that are in use. */
export const gridBoard = (seen: Size, cols: number, count: number): Size =>
  larger(seen, roomFor({ col: Math.min(cols, count), row: Math.ceil(count / cols) }));

/** The nearest point where a whole card is on the board. */
export const onBoard = ({ x, y }: Point, board: Size): Point => ({
  x: Math.round(between(0, x, Math.max(0, board.w - CARD.w))),
  y: Math.round(between(0, y, Math.max(0, board.h - CARD.h))),
});

/** The nearest place on the grid. */
export function snapped(at: Point): Point {
  const { col, row } = cellAt(at);
  return cellPlace({ col: Math.max(0, Math.round(col)), row: Math.max(0, Math.round(row)) });
}

/** The place of the nth card, from 0, when cards fill rows of this many columns. */
export const gridPlace = (index: number, cols: number): Point =>
  cellPlace({ col: index % cols, row: Math.floor(index / cols) });

/** Which card's place a point is nearest to. The opposite of gridPlace. */
export function gridIndex(at: Point, cols: number, count: number): number {
  const { col, row } = cellAt(at);
  const index = Math.max(0, Math.round(row)) * cols + between(0, Math.round(col), cols - 1);
  return Math.min(count - 1, index);
}

/** The order after one item has moved to this index, and the others have made room. */
export function reordered(ids: string[], id: string, index: number): string[] {
  const rest = ids.filter((other) => other !== id);
  return rest.toSpliced(index, 0, id);
}

const MARGIN = 20;

/** A random place in the part of the board that can be seen, away from its edges. */
export function randomPlace(seen: Point & Size): Point {
  const along = (start: number, room: number) =>
    Math.round(start + MARGIN + Math.random() * Math.max(10, room - 2 * MARGIN));
  return { x: along(seen.x, seen.w - CARD.w), y: along(seen.y, seen.h - CARD.h) };
}

export type Places = Map<string, Point>;

/** A random place for each card, anywhere on the board. */
export function scattered(cards: { id: string }[], board: Size): Places {
  const anywhere = () => ({
    x: Math.random() * (board.w - CARD.w),
    y: Math.random() * (board.h - CARD.h),
  });
  return new Map(cards.map(({ id }) => [id, onBoard(anywhere(), board)]));
}

/**
 * Puts each card at the nearest free place on the grid, from the top down and from left to right.
 * When the board is full, they go in more rows below it.
 */
export function tidied(cards: ({ id: string } & Point)[], board: Size): Places {
  const last = cellAt({ x: board.w - EDGE - CARD.w, y: board.h - EDGE - CARD.h });
  const cols = Math.max(0, Math.floor(last.col)) + 1;
  const rows = Math.max(0, Math.floor(last.row)) + 1;
  const count = cols * Math.max(rows, Math.ceil(cards.length / cols));
  const free = new Set(
    Array.from({ length: count }, (_, i): Cell => ({ col: i % cols, row: Math.floor(i / cols) })),
  );
  const nearestTo = (card: Point): Cell => {
    const at = cellAt(card);
    const col = between(0, at.col, cols - 1);
    const row = between(0, at.row, rows - 1);
    const away = (cell: Cell) => (cell.col - col) ** 2 + (cell.row - row) ** 2;
    const nearest = [...free].reduce((best, next) => (away(next) < away(best) ? next : best));
    free.delete(nearest);
    return nearest;
  };
  const inOrder = [...cards].sort((a, b) => a.y - b.y || a.x - b.x);
  return new Map(inOrder.map((card) => [card.id, cellPlace(nearestTo(card))]));
}

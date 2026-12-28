import { expect, test } from "vite-plus/test";
import { emptyStory } from "../testing/stories.ts";
import { blankIdea } from "./idea.ts";
import { freeLayout, gridLayout } from "./ideaLayouts.ts";
import { snapped } from "./ideaPlaces.ts";
import { Story } from "./story.ts";

const cards = ["a", "b", "c"].map((id, i) => blankIdea({ id, x: i * 10, y: 5 }));
const ids = cards.map((c) => c.id);
const story = new Story({ ...emptyStory, ideas: cards });
const seen = { w: 700, h: 420 };
const places = (s: Story) => s.data.ideas?.map(({ id, x, y }) => `${id} ${x} ${y}`);

test("in Free, cards lie where they are put, inside the board", () => {
  const free = freeLayout((at) => at);
  const board = free.size(seen, cards);
  expect(board).toEqual({ w: 1400, h: 420 });
  expect(cards.map(free.place)).toEqual(cards.map(({ x, y }) => ({ x, y })));
  expect(free.order(ids, "a", { x: 900, y: 0 })).toEqual(ids);
  const next = free.drop(story, { id: "b", at: { x: 300, y: 999 }, board, order: ids });
  expect(places(next)).toEqual(["a 0 5", "b 300 336", "c 20 5"]);
});

test("a free layout can settle cards on the grid", () => {
  const dropped = { id: "b", at: { x: 170, y: 100 }, board: seen, order: ids };
  expect(places(freeLayout(snapped).drop(story, dropped))).toEqual([
    "a 0 5",
    "b 160 112",
    "c 20 5",
  ]);
});

test("in Grid, cards fill rows, and dropping one changes only the order", () => {
  const grid = gridLayout(2);
  expect(grid.size(seen, cards)).toEqual(seen);
  expect(cards.map(grid.place)).toEqual([
    { x: 14, y: 14 },
    { x: 160, y: 14 },
    { x: 14, y: 112 },
  ]);
  const at = { x: 20, y: 120 };
  const order = grid.order(ids, "a", at);
  expect(order).toEqual(["b", "c", "a"]);
  expect(places(grid.drop(story, { id: "a", at, board: seen, order }))).toEqual([
    "b 10 5",
    "c 20 5",
    "a 0 5",
  ]);
});

test("in Free, a card that was put left of the board or above it is at its edge", () => {
  expect(freeLayout((at) => at).place({ x: -3, y: -200 }, 0)).toEqual({ x: 0, y: 0 });
});

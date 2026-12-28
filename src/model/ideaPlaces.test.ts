import { afterEach, expect, test, vi } from "vite-plus/test";
import {
  freeBoard,
  gridBoard,
  gridIndex,
  gridPlace,
  onBoard,
  randomPlace,
  reordered,
  scattered,
  snapped,
  tidied,
} from "./ideaPlaces.ts";

const seen = { w: 700, h: 420 };

afterEach(() => vi.restoreAllMocks());

test("a free board is twice as wide as what can be seen", () => {
  expect(freeBoard(seen, [{ x: 30, y: 40 }])).toEqual({ w: 1400, h: 420 });
});

test("a free board has room for cards that were put there in a larger window", () => {
  const cards = [
    { x: 1500, y: 40 },
    { x: 30, y: 600 },
  ];
  expect(freeBoard(seen, cards)).toEqual({ w: 1632, h: 684 });
});

test("a grid is as high as its rows, and fills what can be seen", () => {
  expect(gridBoard(seen, 4, 4)).toEqual(seen);
  expect(gridBoard(seen, 2, 9)).toEqual({ w: 700, h: 28 + 5 * 98 - 14 });
  expect(gridBoard(seen, 4, 0)).toEqual(seen);
});

test("a grid is as wide as the columns in use", () => {
  expect(gridBoard(seen, 8, 9)).toEqual({ w: 28 + 8 * 146 - 14, h: 420 });
  expect(gridBoard(seen, 8, 2)).toEqual(seen);
});

test("onBoard moves a card that is partly outside to the inside", () => {
  expect(onBoard({ x: -5, y: 400 }, seen)).toEqual({ x: 0, y: 336 });
  expect(onBoard({ x: 10.4, y: 20.6 }, seen)).toEqual({ x: 10, y: 21 });
  expect(onBoard({ x: 50, y: 50 }, { w: 100, h: 60 })).toEqual({ x: 0, y: 0 });
});

test("snapped gives the nearest place on the grid", () => {
  expect(snapped({ x: 0, y: 0 })).toEqual({ x: 14, y: 14 });
  expect(snapped({ x: 100, y: 60 })).toEqual({ x: 160, y: 14 });
  expect(snapped({ x: 80, y: 64 })).toEqual({ x: 14, y: 112 });
});

test("cards in a grid fill rows, and gridIndex finds the place again", () => {
  expect([0, 1, 4].map((i) => gridPlace(i, 4))).toEqual([
    { x: 14, y: 14 },
    { x: 160, y: 14 },
    { x: 14, y: 112 },
  ]);
  expect([0, 3, 5].map((i) => gridIndex(gridPlace(i, 4), 4, 9))).toEqual([0, 3, 5]);
  expect(gridIndex({ x: -90, y: -90 }, 4, 9)).toBe(0);
  expect(gridIndex({ x: 5000, y: 14 }, 4, 9)).toBe(3);
  expect(gridIndex({ x: 14, y: 5000 }, 4, 9)).toBe(8);
});

test("the others make room for a card that moves", () => {
  expect(reordered(["a", "b", "c", "d"], "a", 2)).toEqual(["b", "c", "a", "d"]);
  expect(reordered(["a", "b", "c", "d"], "d", 0)).toEqual(["d", "a", "b", "c"]);
});

test("a new card lands in the part that can be seen, 20 pixels from its edges", () => {
  const random = vi.spyOn(Math, "random").mockReturnValue(0);
  expect(randomPlace({ x: 300, y: 0, ...seen })).toEqual({ x: 320, y: 20 });
  random.mockReturnValue(1);
  expect(randomPlace({ x: 300, y: 0, ...seen })).toEqual({ x: 300 + 700 - 152, y: 316 });
});

test("scattered cards are all on the board", () => {
  const random = vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValueOnce(0);
  random.mockReturnValue(1);
  expect([...scattered([{ id: "a" }, { id: "b" }], seen)]).toEqual([
    ["a", { x: 0, y: 0 }],
    ["b", { x: 568, y: 336 }],
  ]);
});

test("tidied cards go to the nearest free place, the topmost first", () => {
  const places = tidied(
    [
      { id: "low", x: 20, y: 30 },
      { id: "high", x: 10, y: 10 },
      { id: "far", x: 5000, y: 5000 },
    ],
    seen,
  );
  expect(Object.fromEntries(places)).toEqual({
    high: { x: 14, y: 14 },
    low: { x: 14, y: 112 },
    far: { x: 14 + 3 * 146, y: 14 + 3 * 98 },
  });
});

test("when the board is full, tidied cards go below it, each in its own place", () => {
  const cards = Array.from({ length: 20 }, (_, i) => ({ id: `${i}`, x: 0, y: 0 }));
  const places = [...tidied(cards, seen).values()];
  expect(new Set(places.map(({ x, y }) => `${x} ${y}`)).size).toBe(20);
  expect(Math.max(...places.map(({ x }) => x))).toBeLessThan(seen.w - 132);
  expect(Math.max(...places.map(({ y }) => y))).toBe(14 + 4 * 98);
});

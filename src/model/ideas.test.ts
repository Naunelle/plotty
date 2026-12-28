import { expect, test } from "vite-plus/test";
import { decodeInk, encodeInk, ideaType } from "./ideas.ts";
import type { InkStroke } from "./types.ts";

test("ideaType falls back to Event", () => {
  expect(ideaType("Place").name).toBe("Place");
  expect(ideaType("Nonsense").name).toBe("Event");
});

const strokes: InkStroke[] = [
  {
    k: "p",
    c: 2,
    w: 2.5,
    p: [
      [10, 20],
      [15, 18],
      [0, 40],
    ],
  },
  { k: "m", c: 0, w: 12, p: [[1, 1]] },
];

test("encodeInk writes the start point, then steps, in base 36", () => {
  expect(encodeInk(strokes)).toBe("p2:p:a.k.5.-2.-f.m/m0:3c:1.1");
  expect(encodeInk([{ k: "p", c: 0, w: 1, p: [] }])).toBe("");
});

test("decodeInk reads back what encodeInk wrote", () => {
  expect(decodeInk(encodeInk(strokes))).toEqual(strokes);
});

test("decodeInk skips damaged strokes and fills in missing numbers", () => {
  expect(decodeInk("")).toEqual([]);
  expect(decodeInk(null)).toEqual([]);
  expect(decodeInk("p0:u/x0:u:1.1/p0:u:1/p0:u:1.!")).toEqual([]);
  expect(decodeInk("p:?:1.2.3")).toEqual([{ k: "p", c: 0, w: 3, p: [[1, 2]] }]);
});

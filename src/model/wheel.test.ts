import { test, expect } from "vite-plus/test";
import { card, emptyStory } from "../testing/stories.ts";
import {
  labelFor,
  point,
  sector,
  stampPoint,
  stepFrom,
  togglePins,
  wheelLayout,
  wordsLine,
} from "./wheel.ts";

test("ten scenes share eight gaps and keep the seam at twelve", () => {
  const cards = Array.from({ length: 10 }, (_, i) =>
    card({ id: String(i), act: 1, title: "A scene" }),
  );
  const ring = wheelLayout({ ...emptyStory, cards }, null);
  expect(ring.map((w) => w.start)).toEqual([-88.5, -66.75, -45, -22.5, 0, 45, 90, 135, 180, 225]);
  expect(ring.at(-1)?.end).toBe(268.5);
  expect(point(460, 0)).toEqual({ x: 460, y: 0 });
  expect(sector(ring[4])).toMatch(/^M460 0 A460 460 .* A190 190 .*190 0Z$/);
  expect(labelFor(ring[0])).toEqual({ size: 12, rows: ["A scene"] });
});
test("track angles survive filtering and long labels wrap", () => {
  const waiting = card({
    id: "wait",
    title: "An extremely long title to wrap across the track",
    act: null,
    trackAngle: 31,
    chapterId: "a",
  });
  const [w] = wheelLayout({ ...emptyStory, cards: [waiting, card({ chapterId: "b" })] }, "a");
  expect(w).toEqual({ card: waiting, start: 24, end: 38, inner: 476, outer: 526 });
  expect(labelFor(w).rows).toHaveLength(2);
  expect(wheelLayout({ ...emptyStory, cards: [] }, null)).toEqual([]);
});

test("a title that can't fit in its wedge is left out", () => {
  const narrow = {
    card: card({ act: 1, title: "Title" }),
    start: 0,
    end: 1,
    inner: 190,
    outer: 460,
  };
  expect(labelFor(narrow)).toEqual({ size: 8, rows: [] });
});
test("stamps go in from the outer edge, along the side that is higher on the screen", () => {
  const right = { card: card({ act: 1 }), start: -20, end: 20, inner: 190, outer: 460 };
  const first = stampPoint(right, 0, 0);
  expect(Math.hypot(first.x, first.y)).toBeCloseTo(447);
  expect(first.y).toBeLessThan(0);
  const second = stampPoint(right, 1, 0);
  expect(Math.hypot(second.x, second.y)).toBeCloseTo(428);
  // Turned half round, the other side is the higher one.
  expect(stampPoint(right, 0, 180).y).toBeGreaterThan(0);
});
test("stepping stops at the ends, and starts at the near end", () => {
  const order = ["a", "b", "c"];
  expect(stepFrom(order, "a", 1)).toBe("b");
  expect(stepFrom(order, "c", 1)).toBe("c");
  expect(stepFrom(order, "a", -1)).toBe("a");
  expect(stepFrom(order, undefined, 1)).toBe("a");
  expect(stepFrom(order, "elsewhere", -1)).toBe("c");
  expect(stepFrom([], undefined, 1)).toBeUndefined();
});
test("details open for more scenes, and close once all the chosen ones are open", () => {
  expect(togglePins([], ["a"])).toEqual(["a"]);
  expect(togglePins(["a"], ["a", "b"])).toEqual(["a", "b"]);
  expect(togglePins(["a", "b", "c"], ["a", "b"])).toEqual(["c"]);
});
test("words are shown with the target, if there are any", () => {
  expect(wordsLine({ words: 1200, wordTarget: 2000 })).toBe("1,200 words / 2,000");
  expect(wordsLine({ words: 1200, wordTarget: null })).toBe("1,200 words");
  expect(wordsLine({ words: null, wordTarget: 2000 })).toBe("target 2,000 words");
  expect(wordsLine({ words: null, wordTarget: null })).toBe("");
});

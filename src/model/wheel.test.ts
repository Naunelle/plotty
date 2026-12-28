import { test, expect } from "vite-plus/test";
import { card, emptyStory } from "../testing/stories.ts";
import { wheelLayout, point, sector, labelFor } from "./wheel.ts";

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

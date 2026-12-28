import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import {
  QUARTER_BORDERS,
  QUARTER_COLORS,
  UNASSIGNED_BORDER,
  UNASSIGNED_COLOR,
} from "../colours.ts";
import { Story } from "../story.ts";
import type { Card } from "../types.ts";

const coloursOf = (cards: Card[]) =>
  new Story({ ...emptyStory, chapters: [{ id: "ch1", title: "" }], cards }).colours;
const placed = (n: number, chapterId = "ch1") =>
  Array.from({ length: n }, (_, i) => card({ id: `${chapterId}-${i}`, act: 1, chapterId }));

test("the placed scenes of a chapter are shared between its four quarters", () => {
  expect([...coloursOf(placed(8)).quarters().values()]).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  expect([...coloursOf(placed(3)).quarters().values()]).toEqual([0, 0, 1]);
});

test("each chapter starts again from the first quarter", () => {
  const both = coloursOf([...placed(3), ...placed(1, "ch2")]);
  expect(both.quarters().get("ch2-0")).toBe(0);
});

test("a scene's own colour comes first, then its quarter's", () => {
  const all = coloursOf([
    card({ id: "own", act: 1, customColor: "#ffffff" }),
    card({ id: "loose", act: null }),
    card({ id: "placed", act: 1 }),
  ]).all();
  expect(all.get("own")).toEqual({ fill: "#ffffff", edge: "#b3b3b3" });
  expect(all.get("loose")).toEqual({ fill: UNASSIGNED_COLOR, edge: UNASSIGNED_BORDER });
  expect(all.get("placed")).toEqual({ fill: QUARTER_COLORS[0], edge: QUARTER_BORDERS[0] });
});

import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import { Story } from "../story.ts";
import type { Card, DropSpec } from "../types.ts";

const ids = (cards: Card[]) => cards.map((c) => c.id).join(" ");
const scene = (id: string, over: Partial<Card> = {}) => card({ id, act: 1, ...over });
const movesOf = (cards: Card[]) => new Story({ ...emptyStory, cards }).moves;
const nudge = (cards: Card[], id: string, direction: 1 | -1) =>
  movesOf(cards).nudge(id, direction).data.cards;
const relocate = (cards: Card[], id: string, spec: DropSpec) =>
  movesOf(cards).relocate(id, spec).data.cards;

test("nudge swaps neighbours and stops at the ends", () => {
  const list = [scene("1"), scene("2")];
  expect(ids(nudge(list, "1", 1))).toBe("2 1");
  expect(nudge(list, "1", -1)).toBe(list);
  expect(nudge(list, "2", 1)).toBe(list);
  expect(nudge(list, "?", 1)).toBe(list);
});

test("nudge places an unplaced scene like its new neighbour", () => {
  const loose = scene("x", { act: null });
  expect(nudge([loose, scene("1", { act: 2 })], "x", 1)[1].act).toBe(2);
  expect(nudge([scene("1", { act: 3 }), loose], "x", -1)[0].act).toBe(3);
  expect(nudge([loose, scene("1", { act: null })], "x", 1)[1].act).toBeNull();
});

test("relocate moves before or after another scene, or to the end", () => {
  const list = [scene("1", { trackAngle: 40 }), scene("2"), scene("3")];
  const before = relocate(list, "1", { act: 1, chapterId: "ch5", beforeId: "3" });
  expect(ids(before)).toBe("2 1 3");
  expect(before[1]).toMatchObject({ chapterId: "ch5", act: 1, trackAngle: null });
  expect(ids(relocate(list, "1", { act: 1, afterId: "2" }))).toBe("2 1 3");
  expect(ids(relocate(list, "1", { act: 1 }))).toBe("2 3 1");
  expect(ids(relocate(list, "1", { act: 1, beforeId: "?" }))).toBe("2 3 1");
  expect(ids(relocate(list, "1", { act: 1, afterId: "?" }))).toBe("2 3 1");
});

test("relocate keeps the chapter and wheel position when it isn't told otherwise", () => {
  const [, moved] = relocate([scene("1", { trackAngle: 40 }), scene("2")], "1", {
    act: null,
  });
  expect(moved).toMatchObject({ id: "1", chapterId: "ch1", trackAngle: 40, act: null });
});

test("relocate ignores an unknown scene or a drop on itself", () => {
  const list = [scene("1"), scene("2")];
  expect(relocate(list, "?", { act: 1 })).toBe(list);
  expect(relocate(list, "1", { act: 1, beforeId: "1" })).toBe(list);
  expect(relocate(list, "1", { act: 1, afterId: "1" })).toBe(list);
});

const story = {
  ...emptyStory,
  chapters: [
    { id: "ch1", title: "" },
    { id: "ch2", title: "" },
  ],
  cards: [scene("1"), scene("2"), scene("3", { chapterId: "ch2" })],
};

const start = new Story(story);

test("drop takes the chapter and act of the scene it is dropped on", () => {
  const after = start.moves.drop("1", "3", "after").data;
  expect(ids(after.cards)).toBe("2 3 1");
  expect(after.cards[2]).toMatchObject({ chapterId: "ch2", act: 1 });
  expect(ids(start.moves.drop("3", "1", "before").data.cards)).toBe("3 1 2");
  expect(start.moves.drop("1", "3", "after", null).data.cards[2].act).toBeNull();
});

test("drop ignores unknown scenes and a drop on itself", () => {
  expect(start.moves.drop("1", "1", "after").data).toBe(story);
  expect(start.moves.drop("?", "1", "after").data).toBe(story);
  expect(start.moves.drop("1", "?", "after").data).toBe(story);
});

test("step moves the chosen scenes together, across chapters", () => {
  expect(ids(start.moves.step(["1"], 1).data.cards)).toBe("2 1 3");
  expect(ids(start.moves.step(["1", "2"], 1).data.cards)).toBe("3 1 2");
  expect(ids(start.moves.step(["2", "3"], -1).data.cards)).toBe("2 3 1");
  expect(start.moves.step(["1", "2"], -1).data).toBe(story);
});

test("append goes after the last placed or unplaced scene of the chapter", () => {
  const list = [
    scene("1"),
    scene("x", { act: null }),
    scene("2", { chapterId: "ch2" }),
    scene("y", { act: null, chapterId: "ch2" }),
  ];
  const append = (id: string, chapterId: string, act: number | null) =>
    movesOf(list).append(id, chapterId, act).data.cards;
  expect(ids(append("2", "ch1", 1))).toBe("1 2 x y");
  expect(ids(append("2", "ch1", null))).toBe("1 x 2 y");
  expect(append("2", "ch1", null)[2]).toMatchObject({ act: null, chapterId: "ch1" });
  // No scene is the last one of its kind, so the last of the chapter counts.
  expect(ids(movesOf([scene("1"), scene("2")]).append("1", "ch1", null).data.cards)).toBe("2 1");
  // A scene can't go after itself. It goes to the end, as in the prototype.
  expect(ids(append("1", "ch1", 1))).toBe("x 2 y 1");
  expect(ids(append("1", "empty", 1))).toBe("x 2 y 1");
});

test("swap exchanges two scenes and changes nothing else about them", () => {
  const list = [scene("1"), scene("x", { act: null }), scene("2")];
  expect(movesOf(list).swap("1", "2").data.cards).toEqual([list[2], list[1], list[0]]);
  expect(movesOf(list).swap("1", "?").data.cards).toBe(list);
  expect(movesOf(list).swap("?", "1").data.cards).toBe(list);
});

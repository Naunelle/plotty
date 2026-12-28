import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../testing/stories.ts";
import { chapterColumns, unplacedColumn } from "./boardColumns.ts";
import { Story } from "./story.ts";

const chapters = [
  { id: "one", title: "One" },
  { id: "two", title: "Two" },
];
const cards = [
  card({ id: "a", chapterId: "two" }),
  card({ id: "b", chapterId: "one", act: 1 }),
  card({ id: "c", chapterId: "one" }),
  card({ id: "d", chapterId: null }),
];
const story = new Story({ ...emptyStory, chapters, cards });
const ids = (scenes: { id: string }[]) => scenes.map((c) => c.id);

test("each chapter that shows has a column with its placed scenes", () => {
  const columns = chapterColumns(cards, chapters, "all");
  expect(columns.map((c) => [c.title, ids(c.scenes)])).toEqual([
    ["One", ["b"]],
    ["Two", []],
  ]);
  expect(chapterColumns(cards, chapters, "two").map((c) => c.key)).toEqual(["two"]);
});

test("unplaced scenes are together, by chapter, and say which it is", () => {
  const { scenes, chapterOf, chapterId } = unplacedColumn(cards, chapters, "all");
  expect(ids(scenes)).toEqual(["c", "a", "d"]);
  expect(scenes.map((c) => chapterOf?.(c))).toEqual(["One", "Two", "No chapter"]);
  expect(chapterId).toBe("one");
});

test("only the chapters that show have their unplaced scenes there", () => {
  const { scenes, chapterId } = unplacedColumn(cards, chapters, "two");
  expect(ids(scenes)).toEqual(["a"]);
  expect(chapterId).toBe("two");
  expect(unplacedColumn([], [], "all").chapterId).toBeNull();
});

test("a chapter's column places a scene there, and Unplaced leaves it in its chapter", () => {
  const two = chapterColumns(cards, chapters, "two")[0];
  const placed = two.drop(story, "c");
  expect(placed.data.cards.find((c) => c.id === "c")).toMatchObject({ chapterId: "two", act: 1 });
  const back = unplacedColumn(cards, chapters, "all").drop(placed, "c");
  expect(back.data.cards.find((c) => c.id === "c")).toMatchObject({ chapterId: "two", act: null });
});

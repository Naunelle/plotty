import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import { Story } from "../story.ts";

const story = new Story({
  ...emptyStory,
  chapters: ["a", "b", "c"].map((id) => ({ id, title: id.toUpperCase() })),
  cards: [card({ id: "1", chapterId: "a" }), card({ id: "2", chapterId: "b" })],
  parts: [
    { id: "p1", name: "One", chapterIds: ["a", "b"] },
    { id: "p2", name: "Two", chapterIds: ["b"] },
  ],
  chapterNotes: { a: "keep", b: "drop" },
});
const order = (s: Story) => s.data.chapters.map((c) => c.id).join("");

test("add puts a chapter at the end, with its own starter scenes", () => {
  const next = story.chapters.add({ id: "d", title: "D" });
  expect(order(next)).toBe("abcd");
  expect(next.data.cards.slice(2).map((c) => c.chapterId)).toEqual(Array(7).fill("d"));
});

test("rename changes one chapter", () => {
  const next = story.chapters.rename("b", "New");
  expect(next.data.chapters.map((c) => c.title)).toEqual(["A", "New", "C"]);
  expect(next.data.chapters[0]).toBe(story.data.chapters[0]);
  expect(story.chapters.rename("?", "New")).toBe(story);
});

test("move takes a chapter to another position", () => {
  expect(order(story.chapters.move(0, 2))).toBe("bca");
  expect(order(story.chapters.move(2, 0))).toBe("cab");
  expect(story.chapters.move(1, 1)).toBe(story);
  expect(story.chapters.move(-1, 0)).toBe(story);
  expect(story.chapters.move(3, 0)).toBe(story);
});

test("delete takes the chapter's scenes, its note and any part left empty", () => {
  const { data } = story.chapters.delete("b");
  expect(data.chapters.map((c) => c.id)).toEqual(["a", "c"]);
  expect(data.cards.map((c) => c.id)).toEqual(["1"]);
  expect(data.parts).toEqual([{ id: "p1", name: "One", chapterIds: ["a"] }]);
  expect(data.chapterNotes).toEqual({ a: "keep" });
});

test("delete copes with a story that never had parts", () => {
  const plain = new Story({ ...emptyStory, chapters: [{ id: "a", title: "A" }] });
  expect(plain.chapters.delete("a").data).toMatchObject({ chapters: [], parts: [] });
});

test("recolour gives chapters a colour, and null takes it off", () => {
  const coloured = story.chapters.recolour(["a", "b"], "#ABCDEF");
  expect(coloured.data.chapterColors).toEqual({ a: "#ABCDEF", b: "#ABCDEF" });
  expect(coloured.chapters.recolour(["a"], null).data.chapterColors).toEqual({ b: "#ABCDEF" });
});

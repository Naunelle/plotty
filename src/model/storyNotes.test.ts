import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../testing/stories.ts";
import { Story } from "./story.ts";
import { jotterPages } from "./storyNotes.ts";
import type { StoryState } from "./types.ts";

const scene = card({ id: "s", title: "", chapterId: "a", notes: "on the scene" });
const data: StoryState = {
  ...emptyStory,
  title: "Book",
  chapters: ["a", "b", "c"].map((id) => ({ id, title: id === "c" ? "" : id })),
  parts: [
    { id: "empty", name: "Empty", chapterIds: [] },
    { id: "p", name: "One", chapterIds: ["a", "b"] },
    { id: "q", name: "Two", chapterIds: ["c"] },
  ],
  chapterNotes: { a: "on a" },
  partNotes: { p: "on One" },
  bookNotes: "on the book",
  cards: [scene],
};
const pages = (at: Parameters<typeof jotterPages>[1]) =>
  jotterPages(data, at).map(({ level, name, value }) => [level, name, value]);
const book = ["book", "Book", "on the book"];

test("the book is all there is without a scene or a chapter", () => {
  expect(pages({ scene: null, scope: "all" })).toEqual([book]);
});

test("a scene comes first, then its own chapter", () => {
  expect(pages({ scene, scope: "b" })).toEqual([
    ["scene", "Untitled", "on the scene"],
    ["chapter", "a", "on a"],
    book,
  ]);
});

test("exactly the chapters of a part give the part", () => {
  expect(pages({ scene: null, scope: ["b", "a"] })).toEqual([["part", "One", "on One"], book]);
  expect(pages({ scene: null, scope: ["a", "c"] })).toEqual([book]);
  expect(pages({ scene: null, scope: "c" })).toEqual([
    ["part", "Two", ""],
    ["chapter", "Untitled chapter", ""],
    book,
  ]);
});

test("each page writes to its own note", () => {
  const written = (at: Parameters<typeof jotterPages>[1]) =>
    jotterPages(data, at)[0].write(new Story(data), "new").data;
  expect(written({ scene, scope: "all" }).cards[0].notes).toBe("new");
  expect(written({ scene: null, scope: "a" }).chapterNotes).toEqual({ a: "new" });
  expect(written({ scene: null, scope: "c" }).partNotes).toEqual({ p: "on One", q: "new" });
  expect(written({ scene: null, scope: "all" }).bookNotes).toBe("new");
});

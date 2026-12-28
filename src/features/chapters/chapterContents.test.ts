import { expect, test } from "vite-plus/test";
import { card } from "../../testing/stories.ts";
import { chapterContents } from "./chapterContents.ts";

test("counts the scenes, words, notes and threads of one chapter", () => {
  const thread = (id: string, note: string) => ({ id, type: "Thread", note });
  const note = { id: "n", text: "Why?", thread: "", quote: "" };
  const cards = [
    card({ draft: "<p>one two</p>", notes: "<p>jot</p>", tags: [thread("a", "Tide")] }),
    card({ draft: "three", critique: [note, note], tags: [thread("b", "Tide")] }),
    card({ chapterId: "ch2", draft: "not this", tags: [thread("c", "Sea")] }),
  ];
  expect(chapterContents(cards, "ch1")).toEqual({
    scenes: 2,
    words: 3,
    notes: 3,
    threads: ["Tide"],
  });
  expect(chapterContents(cards, "?")).toEqual({ scenes: 0, words: 0, notes: 0, threads: [] });
});

import { expect, test } from "vite-plus/test";
import { card } from "../testing/stories.ts";
import { NOTE_FILTERS, kindOf, noteFilter, unmarkedThreads } from "./sceneNotes.ts";

const note = (thread: string) => ({ id: "n", text: "", thread, quote: "" });

test("a note with a thread is a thread note", () => {
  expect(kindOf(note(""))).toBe("text");
  expect(kindOf(note("Tide"))).toBe("thread");
});

test("an unknown filter shows every kind", () => {
  expect(noteFilter("tag").kinds).toEqual(["tag"]);
  expect(noteFilter("?")).toBe(NOTE_FILTERS[0]);
});

test("unmarkedThreads leaves out threads with a note, repeats and links without a name", () => {
  const link = (id: string, note?: string) => ({ id, type: "Thread", note });
  const tags = [link("a", "Tide"), link("b", "Sea"), link("c", "Sea"), link("d")];
  const scene = card({ tags: [...tags, { id: "e", type: "Mood", note: "Glad" }] });
  expect(unmarkedThreads(scene).map((t) => t.id)).toEqual(["a", "b"]);
  expect(unmarkedThreads({ ...scene, critique: [note("Tide")] }).map((t) => t.id)).toEqual(["b"]);
});

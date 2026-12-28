import { expect, test } from "vite-plus/test";
import { card } from "../testing/stories.ts";
import { sceneGroups } from "./sceneGroups.ts";

const chapters = [
  { id: "ch1", title: "One" },
  { id: "ch2", title: "" },
];

test("scenes go under their chapter, placed and unplaced apart", () => {
  const a = card({ id: "a", act: 1 });
  const b = card({ id: "b" });
  expect(sceneGroups([a, b], chapters)).toEqual([
    { key: "ch1", title: "One", chapterId: "ch1", placed: [a], unplaced: [b] },
    { key: "ch2", title: "Untitled chapter", chapterId: "ch2", placed: [], unplaced: [] },
  ]);
});

test("scenes without a chapter, or with an unknown one, come last", () => {
  const a = card({ id: "a", chapterId: null });
  const b = card({ id: "b", chapterId: "gone", act: 1 });
  expect(sceneGroups([a, b], chapters)[2]).toEqual({
    key: "_none",
    title: "No chapter",
    chapterId: null,
    placed: [b],
    unplaced: [a],
  });
});

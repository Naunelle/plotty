import { expect, test } from "vite-plus/test";
import { chaptersBetween, chaptersToggled, isSameSet } from "./selection.ts";

const ids = ["a", "b", "c", "d"];

test("chaptersBetween works in both directions", () => {
  expect(chaptersBetween(ids, "b", "d")).toEqual(["b", "c", "d"]);
  expect(chaptersBetween(ids, "c", "a")).toEqual(["a", "b", "c"]);
  expect(chaptersBetween(ids, "b", "b")).toEqual(["b"]);
});

test("chaptersToggled adds or removes one, in story order", () => {
  expect(chaptersToggled(ids, ["d"], "a")).toEqual(["a", "d"]);
  expect(chaptersToggled(ids, ["a", "d"], "a")).toEqual(["d"]);
});

test("isSameSet ignores the order", () => {
  expect(isSameSet(["a", "b"], ["b", "a"])).toBe(true);
  expect(isSameSet(["a"], ["a", "b"])).toBe(false);
  expect(isSameSet(["a", "c"], ["a", "b"])).toBe(false);
});

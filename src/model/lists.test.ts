import { expect, test } from "vite-plus/test";
import { filterKept, mapKept, renameKey, withoutKey } from "./lists.ts";

test("mapKept and filterKept make a new list only when something changed", () => {
  const list = [1, 2, 3];
  expect(mapKept(list, (n) => n)).toBe(list);
  expect(mapKept(list, (n) => (n === 2 ? 5 : n))).toEqual([1, 5, 3]);
  expect(filterKept(list, () => true)).toBe(list);
  expect(filterKept(list, (n) => n > 1)).toEqual([2, 3]);
});

test("renameKey moves a value to another key and copies the rest", () => {
  const start = { a: 1, b: 2 };
  expect(renameKey(start, "a", "c")).toEqual({ b: 2, c: 1 });
  expect(renameKey(start, "?", "c")).toEqual(start);
  expect(renameKey(undefined, "a", "b")).toEqual({});
  expect(start).toEqual({ a: 1, b: 2 });
});

test("withoutKey copies everything else", () => {
  expect(withoutKey({ a: 1, b: 2 }, "a")).toEqual({ b: 2 });
  expect(withoutKey(undefined, "a")).toEqual({});
});

import { expect, test } from "vite-plus/test";
import { isRecord, parseJson, textOf } from "./json.ts";

test("isRecord accepts objects only", () => {
  expect(isRecord({})).toBe(true);
  for (const v of [null, undefined, "x", 1]) expect(isRecord(v)).toBe(false);
});

test("parseJson reads JSON and throws on anything else", () => {
  expect(parseJson('{"a":[1]}')).toEqual({ a: [1] });
  expect(() => parseJson("{")).toThrow(SyntaxError);
});

test("textOf gives text for text and numbers, and nothing for the rest", () => {
  expect([textOf("a"), textOf(5), textOf(0), textOf(null), textOf({})]).toEqual([
    "a",
    "5",
    "",
    "",
    "",
  ]);
});

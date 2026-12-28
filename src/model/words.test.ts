import { expect, test } from "vite-plus/test";
import { fmtWords, parseWords } from "./words.ts";

test("parseWords reads the digits and ignores the rest", () => {
  expect(parseWords("1,250 words")).toBe(1250);
  expect(parseWords(80)).toBe(80);
  expect(parseWords("none")).toBeNull();
  expect(parseWords(null)).toBeNull();
});

test("fmtWords groups thousands", () => {
  expect(fmtWords(1234567.4)).toBe("1,234,567");
});

import { expect, test } from "vite-plus/test";
import { wholeWords } from "./wholeWords.ts";

test("wholeWords finds the longest phrase, in any case, but not inside a word", () => {
  const found = "Old Tom, tom, Tomb, atom, Tom's".match(wholeWords(["Tom", "Old Tom"]));
  expect(found).toEqual(["Old Tom", "tom", "Tom"]);
});

test("wholeWords treats letters with accents as letters, and symbols literally", () => {
  expect("Zoëtrope".match(wholeWords(["Zo"]))).toBeNull();
  expect("a.c abc".match(wholeWords(["a.c"]))).toEqual(["a.c"]);
});

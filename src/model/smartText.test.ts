import { expect, test } from "vite-plus/test";
import { smartText } from "./smartText.ts";

/** Types into an empty paragraph, one character at a time. */
const typed = (keys: string) =>
  Array.from(keys).reduce((before, key) => {
    const smart = smartText(before, key);
    return smart ? before.slice(0, before.length - smart.replaces) + smart.text : before + key;
  }, "");

test.each([
  ['"Yes," she said.', "“Yes,” she said."],
  [`("It's Sam's")`, "(“It’s Sam’s”)"],
  [`"'No'"`, "“‘No’”"],
  ["Wait--what", "Wait—what"],
  ['no--"stop"', "no—“stop”"],
  ["well-known", "well-known"],
  ["So...", "So…"],
  ["End. Next", "End. Next"],
  ["constructor", "constructor"],
])("%s becomes %s", (keys, text) => {
  expect(typed(keys)).toBe(text);
});

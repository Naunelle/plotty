import { expect, test } from "vite-plus/test";
import { card } from "../testing/stories.ts";
import { fmtWords, parseWords, wordStats } from "./words.ts";

test("parseWords reads the digits and ignores the rest", () => {
  expect(parseWords("1,250 words")).toBe(1250);
  expect(parseWords(80)).toBe(80);
  expect(parseWords("none")).toBeNull();
  expect(parseWords(null)).toBeNull();
});

test("fmtWords groups thousands", () => {
  expect(fmtWords(1234567.4)).toBe("1,234,567");
});

test("wordStats shares what is left between unwritten scenes", () => {
  const cards = [
    card({ id: "written", words: 400 }),
    card({ id: "own target", wordTarget: 100 }),
    card({ id: "auto 1" }),
    card({ id: "auto 2", words: null }),
  ];
  const s = wordStats(cards, 1000);
  expect(s).toMatchObject({
    total: 400,
    goal: 1000,
    remaining: 600,
    unwrittenCount: 3,
    autoCount: 2,
    autoEach: 250,
    writtenCount: 1,
  });
  expect(cards.map(s.targetOf)).toEqual([null, 100, 250, 250]);
});

test("wordStats without a goal, or past it, asks for nothing more", () => {
  const cards = [card({ words: 50 }), card()];
  expect(wordStats(cards, null)).toMatchObject({ goal: null, remaining: 0, autoEach: 0 });
  expect(wordStats(cards, null).targetOf(cards[1])).toBeNull();
  expect(wordStats(cards, 10)).toMatchObject({ remaining: 0, autoEach: 0 });
});

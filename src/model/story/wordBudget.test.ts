import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import { Story } from "../story.ts";
import { runningTotals } from "./wordBudget.ts";
import type { Card } from "../types.ts";

const stats = (cards: Card[], wordGoal: number | null) =>
  new Story({ ...emptyStory, cards, wordGoal }).words.stats();

test("what is left is shared between unwritten scenes", () => {
  const cards = [
    card({ id: "written", words: 400 }),
    card({ id: "own target", wordTarget: 100 }),
    card({ id: "auto 1" }),
    card({ id: "auto 2", words: null }),
  ];
  const s = stats(cards, 1000);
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

test("without a goal, or past it, a story asks for nothing more", () => {
  const cards = [card({ words: 50 }), card()];
  expect(stats(cards, null)).toMatchObject({ goal: null, remaining: 0, autoEach: 0 });
  expect(stats(cards, null).targetOf(cards[1])).toBeNull();
  expect(stats(cards, 10)).toMatchObject({ remaining: 0, autoEach: 0 });
});

test("stats also works on some of the scenes", () => {
  const cards = [card({ id: "1", words: 5 }), card({ id: "2", words: 7 })];
  const { words } = new Story({ ...emptyStory, cards });
  expect(words.stats(cards.slice(1))).toMatchObject({ total: 7, goal: null, writtenCount: 1 });
});

test("an equal share is rounded, and is 0 without a goal or scenes", () => {
  const cards = [card({ id: "1" }), card({ id: "2" }), card({ id: "3" })];
  const words = (wordGoal: number | null) => new Story({ ...emptyStory, cards, wordGoal }).words;
  expect(words(1000).equalShare(cards)).toBe(333);
  expect(words(null).equalShare(cards)).toBe(0);
  expect(words(1000).equalShare([])).toBe(0);
});

test("targets are set and cleared for the chosen scenes only", () => {
  const cards = [
    card({ id: "1", wordTarget: 5 }),
    card({ id: "2" }),
    card({ id: "3", wordTarget: 7 }),
  ];
  const story = new Story({ ...emptyStory, cards });
  const targets = (s: Story) => s.data.cards.map((c) => c.wordTarget ?? null);
  expect(targets(story.words.setTargets(cards.slice(0, 2), 50))).toEqual([50, 50, 7]);
  expect(targets(story.words.setTargets(cards.slice(0, 2), null))).toEqual([null, null, 7]);
});

test("clearing targets that aren't there changes nothing", () => {
  const cards = [card({ id: "1" }), card({ id: "2", wordTarget: null })];
  const story = new Story({ ...emptyStory, cards });
  expect(story.words.setTargets(cards, null).data).toBe(story.data);
});

test("running totals add up scene by scene", () => {
  expect(runningTotals([card({ words: 5 }), card(), card({ words: 7 })])).toEqual([5, 5, 12]);
  expect(runningTotals([])).toEqual([]);
});

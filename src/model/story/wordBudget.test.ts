import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import { Story } from "../story.ts";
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

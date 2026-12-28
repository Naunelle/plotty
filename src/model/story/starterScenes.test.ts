import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import { freshDefaultCards } from "../cards.ts";
import { Story } from "../story.ts";

const [first, second] = freshDefaultCards("ch1");
const story = new Story({ ...emptyStory, cards: [first, card({ id: "mine" }), second] });

test("ids lists the untouched starter scenes", () => {
  expect(story.starters.ids()).toEqual([first.id, second.id]);
});

test("remove takes them out, apart from any to keep", () => {
  expect(story.starters.remove().data.cards.map((c) => c.id)).toEqual(["mine"]);
  expect(story.starters.remove([second.id]).data.cards.map((c) => c.id)).toEqual([
    "mine",
    second.id,
  ]);
  const without = story.starters.remove();
  expect(without.starters.remove()).toBe(without);
});

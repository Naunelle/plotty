import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import { Story } from "../story.ts";

const story = new Story({
  ...emptyStory,
  cards: [card({ id: "1" }), card({ id: "2", chapterId: "ch2" }), card({ id: "3" })],
});
const ids = (s: Story) => s.data.cards.map((c) => c.id).join(" ");

test("change changes only the chosen scenes", () => {
  const next = story.scenes.change(["1", "3"], (scene) => scene.with({ act: 1 }));
  expect(next.data.cards.map((c) => c.act)).toEqual([1, null, 1]);
  expect(next.data.cards[1]).toBe(story.data.cards[1]);
  expect(story.scenes.change(["?"], (scene) => scene.with({ act: 1 }))).toBe(story);
});

test("insert puts a scene before or after another, or at the end", () => {
  const added = card({ id: "new" });
  expect(ids(story.scenes.insert(added, { beforeId: "1" }))).toBe("new 1 2 3");
  expect(ids(story.scenes.insert(added, { afterId: "1" }))).toBe("1 new 2 3");
  expect(ids(story.scenes.insert(added, {}))).toBe("1 2 3 new");
});

test("add puts a scene after the last one of its chapter", () => {
  expect(ids(story.scenes.add(card({ id: "new", chapterId: "ch2" })))).toBe("1 2 new 3");
  expect(ids(story.scenes.add(card({ id: "new", chapterId: "ch9" })))).toBe("1 2 3 new");
});

test("delete removes the chosen scenes", () => {
  expect(ids(story.scenes.delete(["1", "2"]))).toBe("3");
  expect(story.scenes.delete(["?"])).toBe(story);
});

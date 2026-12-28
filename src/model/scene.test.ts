import { expect, test } from "vite-plus/test";
import { card } from "../testing/stories.ts";
import { Scene, changeScene, changeScenes } from "./scene.ts";

test("a scene's traits can be chained, and none of them changes the original", () => {
  const start = new Scene(card());
  const next = start.title
    .rename("Storm")
    .draft.write("two words")
    .stickers.toggle("t", "ask")
    .tags.add({ type: "Mood" });
  expect(next).toBeInstanceOf(Scene);
  expect(next.data).toMatchObject({
    title: "Storm",
    words: 2,
    stickers: [{ k: "t", l: "ask" }],
    tags: [{ type: "Mood" }],
  });
  expect(start.data).toEqual(card());
});

test("changeScenes and changeScene keep the data of scenes that stay the same", () => {
  const cards = [card({ id: "1" }), card({ id: "2" })];
  expect(changeScenes(cards, (s) => s)).toBe(cards);
  const next = changeScene(cards, "2", (s) => s.title.rename("New"));
  expect(next[0]).toBe(cards[0]);
  expect(next[1].title).toBe("New");
  expect(changeScene(cards, "?", (s) => s.title.rename("New"))).toBe(cards);
});

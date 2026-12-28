import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import { Story } from "../story.ts";

const link = (note: string, intensity?: number) => ({
  id: note,
  type: "Thread",
  role: "step",
  note,
  ...(intensity && { intensity }),
});
const mood = { id: "m", type: "Mood", note: "Tide" };
const story = new Story({
  ...emptyStory,
  threads: ["Tide", "Letter"],
  cards: [
    card({ id: "a", tags: [link("Tide"), link("Letter", 2), mood] }),
    card({ id: "b", tags: [link("Tide", 5)] }),
  ],
});
const values = ({ data }: Story) => data.cards.map((c) => c.tags.map((t) => t.intensity ?? null));
const at = (cardId: string, thread: string) => ({ cardId, thread });

test("set changes only the scene's place in that thread", () => {
  const next = story.intensities.set([at("a", "Tide")], 4.5);
  expect(values(next)).toEqual([[4.5, 2, null], [5]]);
  expect(next.data.cards[1]).toBe(story.data.cards[1]);
});

test("set takes the nearest half step from 1 to 5", () => {
  expect(values(story.intensities.set([at("a", "Tide")], 3.3))[0][0]).toBe(3.5);
  expect(values(story.intensities.set([at("a", "Tide")], 80))[0][0]).toBe(5);
});

test("shift moves each by half a step, and one that was never set from the middle", () => {
  const all = [at("a", "Tide"), at("a", "Letter"), at("b", "Tide")];
  expect(values(story.intensities.shift(all, -1))).toEqual([[2.5, 1.5, null], [4.5]]);
  expect(values(story.intensities.shift(all, 1))).toEqual([[3.5, 2.5, null], [5]]);
});

test("nothing changes at the end of the scale, for the same value, or for an unknown place", () => {
  expect(story.intensities.shift([at("b", "Tide")], 1).data).toBe(story.data);
  expect(story.intensities.set([at("a", "Letter")], 2).data).toBe(story.data);
  expect(story.intensities.set([at("b", "Letter"), at("?", "Tide")], 2).data).toBe(story.data);
});

test("a link without a name is a thread too", () => {
  const nameless = new Story({
    ...emptyStory,
    cards: [card({ id: "a", tags: [{ id: "x", type: "Thread" }] })],
  });
  expect(values(nameless.intensities.set([at("a", "")], 1))).toEqual([[1]]);
});

import { expect, test } from "vite-plus/test";
import { emptyStory } from "../../testing/stories.ts";
import { Story } from "../story.ts";

const one = { id: "p1", name: "One", chapterIds: ["a"] };
const two = { id: "p2", name: "Two", chapterIds: ["b"] };
const story = new Story({ ...emptyStory, parts: [one], partNotes: { p1: "note", p2: "other" } });

test("add puts a part at the end", () => {
  expect(story.parts.add(two).data.parts).toEqual([one, two]);
  expect(new Story(emptyStory).parts.add(two).data.parts).toEqual([two]);
});

test("rename changes one part", () => {
  expect(story.parts.rename("p1", "New").data.parts).toEqual([{ ...one, name: "New" }]);
  expect(story.parts.rename("?", "New")).toBe(story);
});

test("delete takes the part and its note", () => {
  const { data } = story.parts.delete("p1");
  expect(data.parts).toEqual([]);
  expect(data.partNotes).toEqual({ p2: "other" });
});

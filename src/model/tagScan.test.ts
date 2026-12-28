import { expect, test } from "vite-plus/test";
import { card } from "../testing/stories.ts";
import { link, tag, tagStory } from "../testing/tagStory.ts";
import { Story } from "./story.ts";
import { mostUsedName, scenesWithRef, sharedNames, timesUsed, untaggedScenes } from "./tagScan.ts";

const scan = new Story({
  ...tagStory,
  tagLib: [tag("tom", "Tom", "Old Tom", "Red"), tag("sea", "Sea", "red")],
  tagRefs: [{ text: "She", mode: "review", candidateTagIds: [] }],
  cards: [
    card({ id: "1", draft: "Old Tom and old tom. Tom saw the sea. She did too." }),
    card({ id: "2", draft: "Tom, in red, by the sea.", tags: [link("tom")] }),
    card({ id: "3", draft: "The red sea. she" }),
  ],
}).tagSearch.inStory();
const ORDER = ["3", "1", "2", "gone"];

test("mostUsedName gives the name that a scene uses most", () => {
  expect(mostUsedName(scan, "1", "tom")).toEqual({ form: "Old Tom", count: 2 });
  expect(mostUsedName(scan, "3", "tom")).toBeNull();
  expect(mostUsedName(scan, "gone", "tom")).toBeNull();
});

test("timesUsed counts one name in the whole story, in any capitals", () => {
  expect(timesUsed(scan, "tom", "Tom")).toBe(2);
  expect(timesUsed(scan, "tom", "OLD TOM")).toBe(2);
  expect(timesUsed(scan, "tom", "Red")).toBe(0);
  expect(timesUsed(scan, "gone", "Tom")).toBe(0);
});

test("untaggedScenes goes tag by tag, in the order of the scenes", () => {
  expect(untaggedScenes(scan, ["sea", "tom", "gone"], ORDER)).toEqual([
    { tagId: "sea", sceneId: "3", form: "Sea", count: 1 },
    { tagId: "sea", sceneId: "1", form: "Sea", count: 1 },
    { tagId: "sea", sceneId: "2", form: "Sea", count: 1 },
    { tagId: "tom", sceneId: "1", form: "Old Tom", count: 2 },
  ]);
});

test("scenesWithRef finds a reference in any capitals", () => {
  expect(scenesWithRef(scan, "she", ORDER)).toEqual(["3", "1"]);
  // A name of a tag is no reference.
  expect(scenesWithRef(scan, "red", ORDER)).toEqual([]);
});

test("sharedNames gathers the scenes of each name that several tags have", () => {
  expect(sharedNames(scan, ORDER)).toEqual([
    { text: "Red", tagIds: ["tom", "sea"], sceneIds: ["3", "2"] },
  ]);
});

import { expect, test } from "vite-plus/test";
import { tagStory as story } from "../../testing/tagStory.ts";
import { Story } from "../story.ts";

test("set adds or replaces by text, and falls back to ignore", () => {
  const added = new Story(story).tagReferences.set({ text: " Rose ", mode: "nonsense" }).data;
  expect(added.tagRefs?.[1]).toEqual({ text: "Rose", mode: "ignore", candidateTagIds: [] });
  const replaced = new Story(story).tagReferences.set({
    text: "The Captain",
    mode: "review",
    candidateTagIds: ["zoe"],
  }).data;
  expect(replaced.tagRefs).toEqual([
    { text: "The Captain", mode: "review", candidateTagIds: ["zoe"] },
  ]);
  expect(new Story(story).tagReferences.set({ text: " " }).data).toBe(story);
});

test("resolve keeps one choice per scene and word", () => {
  expect(new Story(story).tagReferences.resolve("1", "The Captain", "zoe").data.tagRes).toEqual([
    { sceneId: "1", ref: "The Captain", tagId: "zoe" },
  ]);
  expect(new Story(story).tagReferences.resolve("2", "the captain", "").data.tagRes).toHaveLength(
    2,
  );
});

test("a word that is ignored without any tags is dismissed, and the others are open", () => {
  const refs = [
    { text: "Rose", mode: "ignore", candidateTagIds: [] },
    { text: "she", mode: "ignore", candidateTagIds: ["zoe"] },
    { text: "her", mode: "review", candidateTagIds: [] },
  ];
  const { tagReferences } = new Story({ ...story, tagRefs: refs });
  expect(tagReferences.dismissed()).toEqual([refs[0]]);
  expect(tagReferences.open()).toEqual([refs[1], refs[2]]);
  expect(new Story({ ...story, tagRefs: undefined }).tagReferences.open()).toEqual([]);
});

test("meaning gives the tag, nothing for Neither, and null while undecided", () => {
  const start = new Story(story);
  expect(start.tagReferences.meaning("1", "The Captain")).toBe("tom");
  expect(start.tagReferences.meaning("2", "the captain")).toBeNull();
  const neither = start.tagReferences.resolve("2", "the captain", "");
  expect(neither.tagReferences.meaning("2", "the captain")).toBe("");
  expect(new Story({ ...story, tagRes: undefined }).tagReferences.meaning("1", "x")).toBeNull();
});

test("remove forgets the word and its decisions, and leaves the scenes alone", () => {
  const added = new Story(story).tagReferences.set({ text: "she" }).tagReferences;
  const s = added.resolve("1", "she", "zoe").tagReferences.remove("The Captain").data;
  expect(s.tagRefs?.map((r) => r.text)).toEqual(["she"]);
  expect(s.tagRes).toEqual([{ sceneId: "1", ref: "she", tagId: "zoe" }]);
  expect(s.cards).toBe(story.cards);
  const none = new Story({ ...story, tagRefs: undefined, tagRes: undefined });
  expect(none.tagReferences.remove("x").data.tagRefs).toEqual([]);
});

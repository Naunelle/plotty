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

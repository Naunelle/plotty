import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import { link, tagStory as story } from "../../testing/tagStory.ts";
import { Story } from "../story.ts";
import { anyScene, inDraft, inSummary, taggedWith } from "./tagReplacement.ts";

test("rewriter changes only the chosen names, never part of a longer one", () => {
  const mark = (m: string) => `[${m}]`;
  const { tagReplacement } = new Story(story);
  expect(tagReplacement.rewriter(["Tom"], mark)("Tom, Old Tom, TOM, Tomb")).toBe(
    "[Tom], Old Tom, [TOM], Tomb",
  );
  expect(tagReplacement.rewriter([], mark)("Tom")).toBe("Tom");
  expect(new Story(emptyStory).tagReplacement.rewriter(["Tom"], mark)("Tom")).toBe("Tom");
});

const start = new Story({
  ...story,
  cards: [
    card({
      id: "1",
      draft: "<p>Tom &amp; Zoë</p>",
      text: "Tom",
      tags: [link("tom", { anchor: "Tom" }), link("sea", { anchor: "Tom" })],
    }),
    card({ id: "2", draft: "Tom", text: "Tom" }),
    card({ id: "3", draft: "nobody", text: "nobody" }),
  ],
});
const change = { tagId: "tom", names: ["Tom"], by: "Big Tim" };

test("count says how often the names would be replaced", () => {
  const { tagReplacement } = start;
  const texts = [inDraft, inSummary];
  expect(tagReplacement.count(["Tom"], { scenes: anyScene, texts })).toBe(4);
  expect(tagReplacement.count(["Tom"], { scenes: taggedWith("tom"), texts: [inDraft] })).toBe(1);
  expect(tagReplacement.count([], { scenes: anyScene, texts })).toBe(0);
});

test("apply changes the chosen texts and the tag's anchors", () => {
  const { cards } = start.tagReplacement.apply({
    ...change,
    scenes: anyScene,
    texts: [inDraft, inSummary],
  }).data;
  expect(cards[0]).toMatchObject({
    draft: "<p>Big Tim &amp; Zoë</p>",
    words: 4,
    text: "Big Tim",
    tags: [{ anchor: "Big Tim" }, { anchor: "Tom" }],
  });
  expect(cards[1]).toMatchObject({ draft: "Big Tim", words: 2, text: "Big Tim" });
  expect(cards[2]).toBe(start.data.cards[2]);
});

test("apply can be limited to tagged scenes and to some of their texts", () => {
  const { cards } = start.tagReplacement.apply({
    ...change,
    scenes: taggedWith("tom"),
    texts: [inSummary],
  }).data;
  expect(cards[0]).toMatchObject({ draft: "<p>Tom &amp; Zoë</p>", text: "Big Tim" });
  expect(cards[1]).toBe(start.data.cards[1]);
});

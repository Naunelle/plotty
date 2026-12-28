import { describe, expect, test } from "vite-plus/test";
import { anyText } from "../../testing/matchers.ts";
import { emptyStory } from "../../testing/stories.ts";
import { tagStory as story } from "../../testing/tagStory.ts";
import { TAG_COLOURS } from "../colours.ts";
import { Story } from "../story.ts";
import type { StoryState } from "../types.ts";

const names = (s: StoryState) => s.tagLib?.map((t) => t.name);
const links = (s: StoryState, i: number) => s.cards[i].tags.map((t) => t.tagId ?? t.type);

describe("the tag library", () => {
  test("add trims the name, tidies aliases and picks the next colour", () => {
    const { story: next, tag: added } = new Story(story).tags.add({
      name: " Harbour ",
      type: " Place ",
      aliases: ["Port", " Port", ""],
    });
    expect(added).toEqual({
      id: anyText,
      name: "Harbour",
      type: "Place",
      colour: TAG_COLOURS[3],
      aliases: ["Port"],
      extra: [],
    });
    expect(next.data.tagLib?.[3]).toBe(added);
    expect(new Story(emptyStory).tags.add({ name: "A", colour: "#fff" }).tag?.colour).toBe("#fff");
  });

  test("add returns the existing tag for a used name, and nothing for an empty one", () => {
    const start = new Story(story);
    expect(start.tags.add({ name: "TOM" })).toEqual({ story: start, tag: story.tagLib?.[1] });
    expect(start.tags.add({ name: " " })).toEqual({ story: start, tag: null });
  });

  test("update changes one tag", () => {
    const s = new Story(story).tags.update("sea", { colour: "#123456" }).data;
    expect(s.tagLib?.map((t) => t.colour)).toEqual(["", "", "#123456"]);
  });

  test("rename refuses an empty or used name", () => {
    expect(names(new Story(story).tags.rename("sea", " Ocean ").data)).toEqual([
      "Zoë",
      "Tom",
      "Ocean",
    ]);
    expect(names(new Story(story).tags.rename("sea", "SEA").data)).toEqual(["Zoë", "Tom", "SEA"]);
    expect(new Story(story).tags.rename("sea", "tom").data).toBe(story);
    expect(new Story(story).tags.rename("sea", " ").data).toBe(story);
  });

  test("addAlias refuses repeats, the tag's own name and unknown tags", () => {
    expect(new Story(story).tags.addAlias("zoe", " Zo ").data.tagLib?.[0].aliases).toEqual([
      "Z",
      "Zo",
    ]);
    expect(new Story(story).tags.addAlias("zoe", "z").data).toBe(story);
    expect(new Story(story).tags.addAlias("zoe", "zoë").data).toBe(story);
    expect(new Story(story).tags.addAlias("zoe", "").data).toBe(story);
    expect(new Story(story).tags.addAlias("?", "x").data).toBe(story);
  });

  test("removeAlias", () => {
    expect(new Story(story).tags.removeAlias("zoe", "Z").data.tagLib?.[0].aliases).toEqual([]);
    expect(new Story(story).tags.removeAlias("?", "Z").data).toBe(story);
  });

  test("delete also removes links, choices and candidates", () => {
    const s = new Story(story).tags.delete("tom").data;
    expect(names(s)).toEqual(["Zoë", "Sea"]);
    expect(links(s, 0)).toEqual(["zoe"]);
    expect(links(s, 1)).toEqual(["Mood"]);
    expect(s.cards[2]).toBe(story.cards[2]);
    expect(s.tagRefs).toEqual([{ text: "the captain", mode: "ignore", candidateTagIds: [] }]);
    expect(s.tagRes).toEqual([]);
  });

  test("delete keeps a reference that has other candidates, or doesn't mention the tag", () => {
    const refs = [
      { text: "he", mode: "assign", candidateTagIds: ["tom", "zoe"] },
      { text: "she", mode: "review", candidateTagIds: ["tom"] },
      { text: "it", mode: "assign", candidateTagIds: ["sea"] },
    ];
    expect(new Story({ ...story, tagRefs: refs }).tags.delete("tom").data.tagRefs).toEqual([
      { text: "he", mode: "assign", candidateTagIds: ["zoe"] },
      { text: "she", mode: "review", candidateTagIds: [] },
      refs[2],
    ]);
  });

  test("merge moves names, links, references and choices to the other tag", () => {
    const s = new Story(story).tags.merge("tom", "zoe").data;
    expect(names(s)).toEqual(["Zoë", "Sea"]);
    expect(s.tagLib?.[0].aliases).toEqual(["Z", "Tom", "Old Tom"]);
    expect(links(s, 0)).toEqual(["zoe"]);
    expect(links(s, 1)).toEqual(["zoe", "Mood"]);
    expect(s.tagRefs?.[0].candidateTagIds).toEqual(["zoe"]);
    expect(s.tagRes?.[0].tagId).toBe("zoe");
  });

  test("merge ignores unknown tags and a merge with itself", () => {
    expect(new Story(story).tags.merge("tom", "tom").data).toBe(story);
    expect(new Story(story).tags.merge("?", "tom").data).toBe(story);
    expect(new Story(story).tags.merge("tom", "?").data).toBe(story);
  });
});

test("tags are found by any of their names, or a part of one", () => {
  const { tags } = new Story(story);
  expect(tags.known(" old tom")?.id).toBe("tom");
  expect(tags.known("old")).toBeUndefined();
  expect(tags.matching("Z").map((t) => t.id)).toEqual(["zoe"]);
  expect(tags.matching("").map((t) => t.id)).toEqual(["zoe", "tom", "sea"]);
  expect(new Story(emptyStory).tags.matching("a")).toEqual([]);
});

test("sharing finds another tag with the same name", () => {
  const { tags } = new Story(story);
  expect(tags.sharing("sea", "old tom")?.id).toBe("tom");
  expect(tags.sharing("tom", "Old Tom")).toBeUndefined();
});

test("types and byType follow the order of the tags, with no type last", () => {
  const { tags } = new Story(story).tags
    .update("tom", { type: "Person" })
    .tags.update("sea", { type: "Place" });
  const ids = (groups: ReturnType<typeof tags.byType>) =>
    groups.map((g) => [g.type, ...g.tags.map((t) => t.id)]);
  expect(tags.types()).toEqual(["Person", "Place"]);
  expect(ids(tags.byType())).toEqual([
    ["Person", "tom"],
    ["Place", "sea"],
    ["", "zoe"],
  ]);
  expect(ids(tags.byType(tags.matching("se")))).toEqual([["Place", "sea"]]);
  expect(new Story(emptyStory).tags.byType()).toEqual([]);
});

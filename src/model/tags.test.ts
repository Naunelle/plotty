import { describe, expect, test } from "vite-plus/test";
import { anyText } from "../testing/matchers.ts";
import { card, emptyStory } from "../testing/stories.ts";
import { TAG_COLOURS } from "./colours.ts";
import {
  findUnassigned,
  refContext,
  scanProject,
  scanScene,
  scanText,
  sceneScanText,
  tagAdd,
  tagAliasAdd,
  tagAliasRemove,
  tagDelete,
  tagFormsMap,
  tagKey,
  tagLink,
  tagMerge,
  tagRefSet,
  tagRename,
  tagReplaceApply,
  tagReplaceIn,
  tagResolve,
  tagSafeForms,
  tagUnlink,
  tagUpdate,
} from "./tags.ts";
import type { StoryState, Tag } from "./types.ts";

const tag = (id: string, name: string, ...aliases: string[]): Tag => ({
  id,
  name,
  type: "",
  colour: "",
  aliases,
  extra: [],
});
const link = (tagId: string, over = {}) => ({ id: "l-" + tagId, type: "TagLink", tagId, ...over });

const story: StoryState = {
  ...emptyStory,
  tagLib: [tag("zoe", "Zoë", "Z"), tag("tom", "Tom", "Old Tom"), tag("sea", "Sea")],
  tagRefs: [{ text: "the captain", mode: "assign", candidateTagIds: ["tom"] }],
  tagRes: [{ sceneId: "1", ref: "the captain", tagId: "tom" }],
  cards: [
    card({ id: "1", tags: [link("zoe"), link("tom")], draft: "Zoë met Tom. Tom waved." }),
    card({ id: "2", tags: [link("tom"), { id: "m", type: "Mood" }], text: "Sea" }),
    card({ id: "3" }),
  ],
};
const names = (s: StoryState) => s.tagLib?.map((t) => t.name);
const links = (s: StoryState, i: number) => s.cards[i].tags.map((t) => t.tagId ?? t.type);

test("tagKey ignores case and outer spaces", () => {
  expect(tagKey("  ZoË ")).toBe("zoë");
  expect(tagKey(null)).toBe("");
});

describe("the tag library", () => {
  test("tagAdd trims the name, tidies aliases and picks the next colour", () => {
    const { state, tag: added } = tagAdd(story, {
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
    expect(state.tagLib?.[3]).toBe(added);
    expect(tagAdd(emptyStory, { name: "A", colour: "#fff" }).tag?.colour).toBe("#fff");
  });

  test("tagAdd returns the existing tag for a used name, and nothing for an empty one", () => {
    expect(tagAdd(story, { name: "TOM" })).toEqual({ state: story, tag: story.tagLib?.[1] });
    expect(tagAdd(story, { name: " " })).toEqual({ state: story, tag: null });
  });

  test("tagUpdate changes one tag", () => {
    const s = tagUpdate(story, "sea", { colour: "#123456" });
    expect(s.tagLib?.map((t) => t.colour)).toEqual(["", "", "#123456"]);
  });

  test("tagRename refuses an empty or used name", () => {
    expect(names(tagRename(story, "sea", " Ocean "))).toEqual(["Zoë", "Tom", "Ocean"]);
    expect(names(tagRename(story, "sea", "SEA"))).toEqual(["Zoë", "Tom", "SEA"]);
    expect(tagRename(story, "sea", "tom")).toBe(story);
    expect(tagRename(story, "sea", " ")).toBe(story);
  });

  test("tagAliasAdd refuses repeats, the tag's own name and unknown tags", () => {
    expect(tagAliasAdd(story, "zoe", " Zo ").tagLib?.[0].aliases).toEqual(["Z", "Zo"]);
    expect(tagAliasAdd(story, "zoe", "z")).toBe(story);
    expect(tagAliasAdd(story, "zoe", "zoë")).toBe(story);
    expect(tagAliasAdd(story, "zoe", "")).toBe(story);
    expect(tagAliasAdd(story, "?", "x")).toBe(story);
  });

  test("tagAliasRemove", () => {
    expect(tagAliasRemove(story, "zoe", "Z").tagLib?.[0].aliases).toEqual([]);
    expect(tagAliasRemove(story, "?", "Z")).toBe(story);
  });

  test("tagDelete also removes links, choices and candidates", () => {
    const s = tagDelete(story, "tom");
    expect(names(s)).toEqual(["Zoë", "Sea"]);
    expect(links(s, 0)).toEqual(["zoe"]);
    expect(links(s, 1)).toEqual(["Mood"]);
    expect(s.cards[2]).toBe(story.cards[2]);
    expect(s.tagRefs).toEqual([{ text: "the captain", mode: "ignore", candidateTagIds: [] }]);
    expect(s.tagRes).toEqual([]);
  });

  test("tagDelete keeps a reference that has other candidates, or doesn't mention the tag", () => {
    const refs = [
      { text: "he", mode: "assign", candidateTagIds: ["tom", "zoe"] },
      { text: "she", mode: "review", candidateTagIds: ["tom"] },
      { text: "it", mode: "assign", candidateTagIds: ["sea"] },
    ];
    expect(tagDelete({ ...story, tagRefs: refs }, "tom").tagRefs).toEqual([
      { text: "he", mode: "assign", candidateTagIds: ["zoe"] },
      { text: "she", mode: "review", candidateTagIds: [] },
      refs[2],
    ]);
  });
});

describe("linking tags to scenes", () => {
  test("tagLink adds a link once, and only for a known tag", () => {
    const s = tagLink(story, "3", "sea", { anchor: "waves" });
    expect(s.cards[2].tags).toEqual([
      { id: anyText, type: "TagLink", tagId: "sea", anchor: "waves" },
    ]);
    expect(tagLink(story, "1", "zoe").cards[0]).toBe(story.cards[0]);
    expect(tagLink(story, "1", "?")).toBe(story);
  });

  test("tagUnlink removes one link from one scene", () => {
    const s = tagUnlink(story, "1", "l-tom");
    expect(links(s, 0)).toEqual(["zoe"]);
    expect(links(s, 1)).toEqual(["tom", "Mood"]);
  });

  test("tagMerge moves names, links, references and choices to the other tag", () => {
    const s = tagMerge(story, "tom", "zoe");
    expect(names(s)).toEqual(["Zoë", "Sea"]);
    expect(s.tagLib?.[0].aliases).toEqual(["Z", "Tom", "Old Tom"]);
    expect(links(s, 0)).toEqual(["zoe"]);
    expect(links(s, 1)).toEqual(["zoe", "Mood"]);
    expect(s.tagRefs?.[0].candidateTagIds).toEqual(["zoe"]);
    expect(s.tagRes?.[0].tagId).toBe("zoe");
  });

  test("tagMerge ignores unknown tags and a merge with itself", () => {
    expect(tagMerge(story, "tom", "tom")).toBe(story);
    expect(tagMerge(story, "?", "tom")).toBe(story);
    expect(tagMerge(story, "tom", "?")).toBe(story);
  });
});

describe("words that aren't one tag", () => {
  test("tagRefSet adds or replaces by text, and falls back to ignore", () => {
    const added = tagRefSet(story, { text: " Rose ", mode: "nonsense" });
    expect(added.tagRefs?.[1]).toEqual({ text: "Rose", mode: "ignore", candidateTagIds: [] });
    const replaced = tagRefSet(story, {
      text: "The Captain",
      mode: "review",
      candidateTagIds: ["zoe"],
    });
    expect(replaced.tagRefs).toEqual([
      { text: "The Captain", mode: "review", candidateTagIds: ["zoe"] },
    ]);
    expect(tagRefSet(story, { text: " " })).toBe(story);
  });

  test("tagResolve keeps one choice per scene and word", () => {
    expect(tagResolve(story, "1", "The Captain", "zoe").tagRes).toEqual([
      { sceneId: "1", ref: "The Captain", tagId: "zoe" },
    ]);
    expect(tagResolve(story, "2", "the captain", "").tagRes).toHaveLength(2);
  });
});

describe("finding tags in text", () => {
  test("scanText counts whole words, longest name first, in library order", () => {
    expect(scanText("Old Tom saw zoë. Tom, Tomorrow, Z.", story.tagLib)).toEqual({
      matches: [
        { tagId: "zoe", form: "Zoë", count: 1 },
        { tagId: "zoe", form: "Z", count: 1 },
        { tagId: "tom", form: "Old Tom", count: 1 },
        { tagId: "tom", form: "Tom", count: 1 },
      ],
      ambiguous: [],
    });
  });

  test("scanText sets aside shared names and marked words", () => {
    const lib = [tag("a", "Ann", "Red"), tag("b", "Bob", "red")];
    const refs = [
      { text: "Ann", mode: "review", candidateTagIds: ["a"] },
      { text: "she", mode: "ignore", candidateTagIds: [] },
      { text: " ", mode: "ignore", candidateTagIds: [] },
    ];
    expect(scanText("Ann, red. She", lib, refs)).toEqual({
      matches: [],
      ambiguous: [
        { kind: "ref", text: "Ann", count: 1, mode: "review", candidateTagIds: ["a"] },
        { kind: "shared", text: "Red", count: 1, mode: "ignore", candidateTagIds: ["a", "b"] },
        { kind: "ref", text: "she", count: 1, mode: "ignore", candidateTagIds: [] },
      ],
    });
  });

  test("scanText treats punctuation in a name literally", () => {
    const lib = [tag("x", "Mr. X (Jr)")];
    expect(scanText("Mr. X (Jr) came", lib).matches).toEqual([
      { tagId: "x", form: "Mr. X (Jr)", count: 1 },
    ]);
    expect(scanText("MrA X (Jr) and Mr. X Jr", lib).matches).toEqual([]);
    expect(scanText("say C++? yes", [tag("x", "C++?"), tag("e", " ")]).matches).toHaveLength(1);
  });

  test("scanText finds nothing without text or names", () => {
    expect(scanText("", story.tagLib)).toEqual({ matches: [], ambiguous: [] });
    expect(scanText("Tom")).toEqual({ matches: [], ambiguous: [] });
  });

  test("sceneScanText reads the scene's text, and its summary when asked", () => {
    const c = card({ draft: "<p>Draft</p>", text: "Summary" });
    expect(sceneScanText(c)).toBe("Draft ");
    expect(sceneScanText(c, { summary: true })).toBe("Draft \nSummary");
  });

  test("scanScene uses the story's library", () => {
    expect(scanScene(story.cards[1], story).matches).toEqual([]);
    expect(scanScene(story.cards[1], story, { summary: true }).matches).toEqual([
      { tagId: "sea", form: "Sea", count: 1 },
    ]);
  });

  test("scanProject totals each tag and lists scenes that aren't linked yet", () => {
    const { tags, perScene } = scanProject(story, { summary: true });
    expect(tags).toEqual({
      zoe: { forms: { Zoë: 1 }, total: 1, scenes: ["1"], untaggedScenes: [] },
      tom: { forms: { Tom: 2 }, total: 2, scenes: ["1"], untaggedScenes: [] },
      sea: { forms: { Sea: 1 }, total: 1, scenes: ["2"], untaggedScenes: ["2"] },
    });
    expect(Object.keys(perScene)).toEqual(["1", "2", "3"]);
  });
});

describe("replacing a tag's names", () => {
  test("tagFormsMap lists every name with its tags, and marks the special ones", () => {
    const forms = tagFormsMap({
      ...story,
      tagLib: [tag("a", "Ann", "Red"), tag("b", "Bob", "red", " ")],
      tagRefs: [
        { text: "Ann", mode: "review", candidateTagIds: [] },
        { text: "she", mode: "ignore", candidateTagIds: [] },
        { text: "", mode: "ignore", candidateTagIds: [] },
      ],
    });
    expect([...forms]).toEqual([
      ["ann", { form: "Ann", tagIds: new Set(["a"]), ref: true }],
      ["red", { form: "Red", tagIds: new Set(["a", "b"]), ref: false }],
      ["bob", { form: "Bob", tagIds: new Set(["b"]), ref: false }],
      ["she", { form: "she", tagIds: new Set(), ref: true }],
    ]);
  });

  test("tagSafeForms leaves out names that mean more than one thing", () => {
    const s = {
      ...story,
      tagLib: [tag("a", "Ann", "Red", "Annie"), tag("b", "Bob", "red")],
      tagRefs: [{ text: "annie", mode: "ignore", candidateTagIds: [] }],
    };
    expect(tagSafeForms(s, "a")).toEqual(["Ann"]);
    expect(tagSafeForms(s, "?")).toEqual([]);
  });

  test("tagReplaceIn changes only the chosen names, never part of a longer one", () => {
    const mark = (m: string) => `[${m}]`;
    const chosen = new Set(["tom"]);
    expect(tagReplaceIn("Tom, Old Tom, TOM, Tomb", story, chosen, mark)).toBe(
      "[Tom], Old Tom, [TOM], Tomb",
    );
    expect(tagReplaceIn("Tom", story, new Set(), mark)).toBe("Tom");
    expect(tagReplaceIn("Tom", emptyStory, chosen, mark)).toBe("Tom");
  });

  const start: StoryState = {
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
  };

  test("tagReplaceApply changes text, summary, anchors and the tag's name", () => {
    const s = tagReplaceApply(start, "tom", ["tom"], "Big Tim", {
      drafts: true,
      text: true,
      rename: true,
    });
    expect(s.cards[0]).toMatchObject({
      draft: "<p>Big Tim &amp; Zoë</p>",
      words: 4,
      text: "Big Tim",
      tags: [{ anchor: "Big Tim" }, { anchor: "Tom" }],
    });
    expect(s.cards[1]).toMatchObject({ draft: "Big Tim", text: "Big Tim" });
    expect(s.cards[2]).toBe(start.cards[2]);
    expect(names(s)).toEqual(["Zoë", "Big Tim", "Sea"]);
  });

  test("tagReplaceApply can leave out scenes that aren't linked, and each kind of text", () => {
    const s = tagReplaceApply(start, "tom", ["tom"], "Tim", { onlyTagged: true });
    expect(s.cards[0]).toMatchObject({ draft: "<p>Tom &amp; Zoë</p>", text: "Tom" });
    expect(s.cards[0].tags[0].anchor).toBe("Tim");
    expect(s.cards[1]).toBe(start.cards[1]);
    expect(names(s)).toEqual(["Zoë", "Tom", "Sea"]);
  });
});

test("findUnassigned suggests names used in at least two scenes", () => {
  const texts = [
    "He saw Mary Ann. The Red Door opened. Tom left with Bill.",
    "Then Mary Ann’s dog ran to Bill. And Oslo. The captain and The Captain.",
    "He met Bill in Oslo. I saw Tom.",
  ];
  const s = { ...story, cards: texts.map((draft, i) => card({ id: String(i), draft })) };
  expect(findUnassigned(s)).toEqual([
    { text: "Bill", count: 3 },
    { text: "Mary Ann", count: 2 },
    { text: "Oslo", count: 2 },
  ]);
});

test("refContext shows the words around the first match", () => {
  const long = "word ".repeat(30);
  const found = refContext(card({ draft: `${long}The   Captain ${long}` }), "the captain");
  expect(found?.hit).toBe("The Captain");
  expect(found?.pre).toBe("…" + long.slice(-70));
  expect(found?.post).toBe((" " + long).slice(0, 70) + "…");
  expect(refContext(card({ draft: "a cap b" }), "cap")).toEqual({
    pre: "a ",
    hit: "cap",
    post: " b",
  });
  expect(refContext(card({ draft: "captain" }), "cap")).toBeNull();
});

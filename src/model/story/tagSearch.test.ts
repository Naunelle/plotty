import { describe, expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import { tag, tagStory as story } from "../../testing/tagStory.ts";
import { draftOf, summaryOf } from "../sceneText.ts";
import { Story } from "../story.ts";
import type { StoryState, TagData, TagRef } from "../types.ts";

const searchIn = (s: StoryState) => new Story(s).tagSearch;
const search = searchIn(story);
const inText = (text: string, tagLib?: TagData[], tagRefs?: TagRef[]) =>
  searchIn({ ...emptyStory, tagLib, tagRefs }).inText(text);

describe("finding tags in text", () => {
  test("inText counts whole words, longest name first, in library order", () => {
    expect(inText("Old Tom saw zoë. Tom, Tomorrow, Z.", story.tagLib)).toEqual({
      matches: [
        { tagId: "zoe", form: "Zoë", count: 1 },
        { tagId: "zoe", form: "Z", count: 1 },
        { tagId: "tom", form: "Old Tom", count: 1 },
        { tagId: "tom", form: "Tom", count: 1 },
      ],
      ambiguous: [],
    });
  });

  test("inText sets aside shared names and marked words", () => {
    const lib = [tag("a", "Ann", "Red"), tag("b", "Bob", "red")];
    const refs = [
      { text: "Ann", mode: "review", candidateTagIds: ["a"] },
      { text: "she", mode: "ignore", candidateTagIds: [] },
      { text: " ", mode: "ignore", candidateTagIds: [] },
    ];
    expect(inText("Ann, red. She", lib, refs)).toEqual({
      matches: [],
      ambiguous: [
        { kind: "ref", text: "Ann", count: 1, mode: "review", candidateTagIds: ["a"] },
        { kind: "shared", text: "Red", count: 1, mode: "ignore", candidateTagIds: ["a", "b"] },
        { kind: "ref", text: "she", count: 1, mode: "ignore", candidateTagIds: [] },
      ],
    });
  });

  test("inText treats punctuation in a name literally", () => {
    const lib = [tag("x", "Mr. X (Jr)")];
    expect(inText("Mr. X (Jr) came", lib).matches).toEqual([
      { tagId: "x", form: "Mr. X (Jr)", count: 1 },
    ]);
    expect(inText("MrA X (Jr) and Mr. X Jr", lib).matches).toEqual([]);
    expect(inText("say C++? yes", [tag("x", "C++?"), tag("e", " ")]).matches).toHaveLength(1);
  });

  test("inText finds nothing without text or names", () => {
    expect(inText("", story.tagLib)).toEqual({ matches: [], ambiguous: [] });
    expect(inText("Tom")).toEqual({ matches: [], ambiguous: [] });
  });

  test("inScene reads the text it is asked to", () => {
    expect(search.inScene(story.cards[1]).matches).toEqual([]);
    expect(search.inScene(story.cards[1], [draftOf, summaryOf]).matches).toEqual([
      { tagId: "sea", form: "Sea", count: 1 },
    ]);
  });

  test("inStory totals each tag and lists scenes that aren't linked yet", () => {
    const { tags, perScene } = search.inStory([draftOf, summaryOf]);
    expect(tags).toEqual({
      zoe: { forms: { Zoë: 1 }, total: 1, scenes: ["1"], untaggedScenes: [] },
      tom: { forms: { Tom: 2 }, total: 2, scenes: ["1"], untaggedScenes: [] },
      sea: { forms: { Sea: 1 }, total: 1, scenes: ["2"], untaggedScenes: ["2"] },
    });
    expect(Object.keys(perScene)).toEqual(["1", "2", "3"]);
  });
});

describe("names", () => {
  test("forms lists every name with its tags, and marks the special ones", () => {
    const refs = [
      { text: "Ann", mode: "review", candidateTagIds: [] },
      { text: "she", mode: "ignore", candidateTagIds: [] },
      { text: "", mode: "ignore", candidateTagIds: [] },
    ];
    const forms = searchIn({
      ...story,
      tagLib: [tag("a", "Ann", "Red"), tag("b", "Bob", "red", " ")],
      tagRefs: refs,
    }).forms();
    expect([...forms]).toEqual([
      ["ann", { form: "Ann", tagIds: new Set(["a"]), ref: refs[0] }],
      ["red", { form: "Red", tagIds: new Set(["a", "b"]), ref: null }],
      ["bob", { form: "Bob", tagIds: new Set(["b"]), ref: null }],
      ["she", { form: "she", tagIds: new Set(), ref: refs[1] }],
    ]);
  });

  test("safeForms leaves out names that mean more than one thing", () => {
    const s = {
      ...story,
      tagLib: [tag("a", "Ann", "Red", "Annie"), tag("b", "Bob", "red")],
      tagRefs: [{ text: "annie", mode: "ignore", candidateTagIds: [] }],
    };
    expect(searchIn(s).safeForms("a")).toEqual(["Ann"]);
    expect(searchIn(s).safeForms("?")).toEqual([]);
  });
});

test("suggestions are names used in at least two scenes", () => {
  const texts = [
    "He saw Mary Ann. The Red Door opened. Tom left with Bill.",
    "Then Mary Ann’s dog ran to Bill. And Oslo. The captain and The Captain.",
    "He met Bill in Oslo. I saw Tom.",
  ];
  const s = { ...story, cards: texts.map((draft, i) => card({ id: String(i), draft })) };
  expect(searchIn(s).suggestions()).toEqual([
    { text: "Bill", count: 3 },
    { text: "Mary Ann", count: 2 },
    { text: "Oslo", count: 2 },
  ]);
});

test("newInScene groups the names of each tag the scene doesn't have", () => {
  const draft = "Tom, Old Tom and old tom by the Sea. Zoë.";
  const scene = card({ draft, tags: [{ id: "l", type: "TagLink", tagId: "sea" }] });
  expect(search.newInScene(scene)).toEqual([
    { tagId: "zoe", forms: [{ tagId: "zoe", form: "Zoë", count: 1 }] },
    {
      tagId: "tom",
      forms: [
        { tagId: "tom", form: "Old Tom", count: 2 },
        { tagId: "tom", form: "Tom", count: 1 },
      ],
    },
  ]);
});

import { describe, expect, test } from "vite-plus/test";
import { card, emptyStory } from "../testing/stories.ts";
import { link, tag } from "../testing/tagStory.ts";
import { allNotes, findNotes, groupedBy, splitAtMatches, tagsWithNotes } from "./allNotes.ts";

const note = (id: string, over = {}) => ({ id, text: "", thread: "", quote: "", ...over });
const story = {
  ...emptyStory,
  chapters: [
    { id: "one", title: "One" },
    { id: "two", title: "Two" },
  ],
  tagLib: [tag("sea", "Sea"), tag("tom", "Tom")],
  cards: [
    card({
      id: "2",
      title: "Storm",
      chapterId: "two",
      act: 1,
      tags: [link("sea", { anchor: "waves", comment: "<p>High <b>tide</b></p>" }), link("gone")],
    }),
    card({ id: "3", title: "Loose", chapterId: null, critique: [note("c", { thread: "Boat" })] }),
    card({
      id: "1",
      title: "Harbour",
      chapterId: "one",
      act: 1,
      draft: '<p><mark data-n="b">x</mark> <mark data-n="a">y</mark></p>',
      critique: [note("a", { text: "<p>Why?</p>", quote: "y" }), note("b", { thread: "Tide" })],
      tags: [{ id: "m", type: "Mood" }],
    }),
  ],
};
const notes = allNotes(story);
const ids = (list: typeof notes) => list.map((n) => n.id).join(" ");
const all = { kinds: [], chapterIds: [], tagIds: [], text: "" };

describe("the list of notes", () => {
  test("follows the story, and the text within a scene", () => {
    expect(ids(notes)).toBe("b a l-sea l-gone c");
    expect(notes[1]).toMatchObject({ kind: "text", quote: "y", text: "Why?" });
    expect(notes[2]).toMatchObject({ kind: "tag", quote: "waves", text: "High tide", tag: "Sea" });
    expect(notes[3]).toMatchObject({ tag: "", tagId: "gone" });
  });

  test("is narrowed by kind, chapter, tag and words", () => {
    expect(findNotes(notes, all)).toEqual(notes);
    expect(ids(findNotes(notes, { ...all, kinds: ["thread"] }))).toBe("b c");
    expect(ids(findNotes(notes, { ...all, chapterIds: ["one"] }))).toBe("b a");
    expect(ids(findNotes(notes, { ...all, tagIds: ["sea"] }))).toBe("l-sea");
  });

  test.each([
    [" WHY", "a"],
    ["waves", "l-sea"],
    ["storm", "l-sea l-gone"],
    ["boat", "c"],
    ["sea", "l-sea"],
    ["nothing", ""],
  ])("finds %j in the text, passage, scene, thread or tag", (text, found) => {
    expect(ids(findNotes(notes, { ...all, text }))).toBe(found);
  });

  test("is grouped by a name, with the notes that have none last", () => {
    expect(ids(groupedBy((n) => n.thread)(notes))).toBe("c b a l-sea l-gone");
    expect(ids(groupedBy((n) => n.tag)(notes))).toBe("l-sea b a l-gone c");
  });

  test("tagsWithNotes leaves out tags that no scene has", () => {
    expect(tagsWithNotes(notes, story.tagLib).map((t) => t.id)).toEqual(["sea"]);
    expect(tagsWithNotes(notes)).toEqual([]);
  });
});

test("splitAtMatches takes the words as they are", () => {
  expect(splitAtMatches("Why? Oh why?", "why?")).toEqual(["", "Why?", " Oh ", "why?", ""]);
  expect(splitAtMatches("a.b", ".")).toEqual(["a", ".", "b"]);
  expect(splitAtMatches("abc", " ")).toEqual(["abc"]);
});

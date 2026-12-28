import { describe, expect, test } from "vite-plus/test";
import { card, emptyStory } from "../testing/stories.ts";
import { Story } from "./story.ts";
import {
  SEARCH_PLACES,
  findMatches,
  inStoryOrder,
  replaceMatch,
  replaceMatches,
  searchPattern,
} from "./storySearch.ts";
import type { StoryState } from "./types.ts";

const word = (find: string) => {
  const pattern = searchPattern({ find, matchCase: false, wholeWord: true });
  if (!pattern) throw new Error("Nothing to look for");
  return pattern;
};
const all = (story: Story, pattern: RegExp) =>
  SEARCH_PLACES.flatMap((place) => findMatches(story, pattern, place));

/** "Tom" is once in each place, or once in each kind of text of a place. */
const state: StoryState = {
  ...emptyStory,
  chapters: [{ id: "ch1", title: "Tom comes" }],
  parts: [{ id: "p", name: "Tom's part", chapterIds: ["ch1"] }],
  chapterNotes: { ch1: "<p>Tom</p>" },
  partNotes: { p: "Tom" },
  bookNotes: "Tom",
  characters: ["Tom", "Ann"],
  themes: ["Tom"],
  threads: ["Tom", "Tide"],
  ideas: [
    {
      id: "i",
      type: "Person",
      x: 0,
      y: 0,
      status: "",
      text: "Tom",
      note: "Tom",
      ink: "",
      colour: "",
      extra: [],
    },
  ],
  cards: [
    card({
      id: "1",
      title: "Tom",
      text: "Tom",
      draft: "<p>Tom &amp; <b>Ann</b></p>",
      notes: "Tom",
      critique: [{ id: "n", text: "Tom", thread: "Tide", quote: "Tom" }],
      tags: [
        { id: "a", type: "Mood", char: "Tom", note: "Tom" },
        { id: "b", type: "Thread", note: "Tom" },
        { id: "c", type: "TagLink", tagId: "t", anchor: "Tom" },
      ],
    }),
  ],
};
const story = new Story(state);

describe("searchPattern", () => {
  const found = (find: string, over = {}) =>
    "Cat cat catalogue".match(
      searchPattern({ find, matchCase: false, wholeWord: true, ...over }) ?? /^$/,
    );

  test("finds whole words in any case, unless told otherwise", () => {
    expect(found("cat")).toHaveLength(2);
    expect(found("cat", { matchCase: true })).toHaveLength(1);
    expect(found("cat", { wholeWord: false })).toHaveLength(3);
  });

  test("looks for signs as they are, and for nothing without words", () => {
    expect(found(".", { wholeWord: false })).toBeNull();
    expect(searchPattern({ find: "", matchCase: false, wholeWord: true })).toBeNull();
  });
});

test("every place is searched", () => {
  expect(
    Object.fromEntries(
      SEARCH_PLACES.map((place) => [place.id, findMatches(story, word("tom"), place).length]),
    ),
  ).toEqual({
    titles: 1,
    text: 1,
    drafts: 1,
    notes: 1,
    pnotes: 1,
    names: 4,
    threads: 1,
    chapters: 2,
    bookNotes: 3,
    ideas: 2,
  });
});

test("a match says where it is, with the words around it", () => {
  const long = `<p>${"start ".repeat(6)}</p><p>Then <b>Tom</b> left.</p><p>${"end ".repeat(9)}</p>`;
  const [match] = all(
    new Story({ ...emptyStory, cards: [card({ id: "1", title: "", draft: long })] }),
    word("tom"),
  );
  expect(match).toMatchObject({
    text: { label: "Scene text", of: "Untitled", cardId: "1" },
    before: "… start start start start Then ",
    hit: "Tom",
    after: " left. end end end end end end…",
  });
});

test("matches are in the order of the story", () => {
  const chapters = ["x", "y"].map((id) => ({ id, title: "Tom" }));
  const cards = [
    card({ id: "2", chapterId: "y", act: 1, title: "Tom", draft: "Tom" }),
    card({ id: "1", chapterId: "x", act: 1, title: "Tom" }),
  ];
  const ordered = new Story({ ...emptyStory, chapters, cards });
  expect(
    inStoryOrder(ordered, all(ordered, word("tom"))).map(({ text }) => text.cardId ?? text.label),
  ).toEqual(["1", "2", "2", "Chapter title", "Chapter title"]);
});

test("everything is replaced, in the chosen places only", () => {
  const changed = replaceMatches(story, word("tom"), "Tim $&", SEARCH_PLACES);
  expect(all(changed, word("tom"))).toEqual([]);
  expect(changed.data.cards[0]).toMatchObject({
    title: "Tim $&",
    draft: "<p>Tim $&amp; &amp; <b>Ann</b></p>",
    critique: [{ thread: "Tide", quote: "Tom" }],
  });
  expect(changed.data).toMatchObject({
    characters: ["Tim $&", "Ann"],
    threads: ["Tim $&", "Tide"],
    chapterNotes: { ch1: "<p>Tim $&amp;</p>" },
  });
  const [titles] = SEARCH_PLACES;
  const onlyTitles = replaceMatches(story, word("tom"), "Tim", [titles]);
  expect(onlyTitles.data).toEqual({
    ...state,
    cards: [{ ...state.cards[0], title: "Tim" }],
  });
});

test("nothing to replace leaves the story as it is", () => {
  expect(replaceMatches(story, word("nobody"), "x", SEARCH_PLACES)).toBe(story);
});

test("names that become the same are kept once, and threads become one", () => {
  const { data } = replaceMatches(story, word("tom"), "Ann", SEARCH_PLACES);
  expect(data.characters).toEqual(["Ann"]);
  const tide = replaceMatches(story, word("tom"), "Tide", SEARCH_PLACES).data;
  expect(tide.threads).toEqual(["Tide"]);
});

test("one match is replaced, with formatting and highlights kept", () => {
  const draft = '<p>Tom <mark data-n="n">and <b>Tom</b></mark> Tom</p>';
  const three = new Story({ ...emptyStory, cards: [card({ draft })] });
  const matches = all(three, word("tom"));
  expect(matches).toHaveLength(3);
  expect(replaceMatch(three, matches[1], word("tom"), "Tim").data.cards[0].draft).toBe(
    '<p>Tom <mark data-n="n">and <b>Tim</b></mark> Tom</p>',
  );
});

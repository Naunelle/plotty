import { describe, expect, test } from "vite-plus/test";
import { card, emptyStory } from "../testing/stories.ts";
import { freshDefaultCards } from "./cards.ts";
import {
  applyScrivenerImport,
  autoMatchSections,
  editDistance,
  mdToDraftHtml,
  normTitle,
  parseDraftSections,
  reassign,
  sectionsFromMarkdown,
  titleSimilarity,
} from "./draftImport.ts";
import type { DraftSection, SectionMatch } from "./types.ts";

test("normTitle drops numbering, punctuation and case", () => {
  expect(normTitle("Chapter 12 - The End!")).toBe("the end");
  expect(normTitle("3. Café,  noir")).toBe("café noir");
  expect(normTitle(null)).toBe("");
});

test("editDistance", () => {
  expect(editDistance("kitten", "sitting")).toBe(3);
  expect(editDistance("", "abc")).toBe(3);
  expect(editDistance("same", "same")).toBe(0);
});

test("titleSimilarity is the best of shared words, containment and spelling", () => {
  expect(titleSimilarity("same", "same")).toBe(1);
  expect(titleSimilarity("", "x")).toBe(0);
  expect(titleSimilarity("red door", "door red")).toBe(1);
  expect(titleSimilarity("storm", "the big storm at sea")).toBe(0.65);
  expect(titleSimilarity("abcd", "abce")).toBe(0.75);
  expect(titleSimilarity("abc", "xyz")).toBe(0);
});

test("autoMatchSections matches equal titles, then similar ones, each scene once", () => {
  const scenes = [
    card({ id: "1", title: "The Harbour" }),
    card({ id: "2", title: "Storm" }),
    card({
      id: "3",
      title: "Climax",
      act: 1,
      placeholder: "What is the peak confrontation or decision?",
    }),
  ];
  const sections = ["1. the harbour", "Storms", "Storm.", "Climaxx", "", "Stormy"].map((title) => ({
    title,
  }));
  expect(autoMatchSections(sections, scenes)).toEqual([
    { target: "1", status: "matched" },
    { target: "new", status: "new" },
    { target: "2", status: "matched" },
    { target: "new", status: "new" },
    { target: "new", status: "new" },
    { target: "new", status: "new" },
  ]);
  expect(autoMatchSections([{ title: "Stormy" }, { title: "Storms" }], scenes)).toEqual([
    { target: "2", status: "check" },
    { target: "new", status: "new" },
  ]);
});

test("mdToDraftHtml turns bold, italics and paragraphs into editor HTML", () => {
  expect(mdToDraftHtml("**b** *i* _j_ a_b_c\r\nnext\n\n\n<two>")).toBe(
    "<p><b>b</b> <i>i</i> <i>j</i> a_b_c<br>next</p><p>&lt;two&gt;</p>",
  );
  expect(mdToDraftHtml("")).toBe("");
});

test("mdToDraftHtml leaves escaped marks as they are", () => {
  expect(mdToDraftHtml("\\*x\\* \\_y\\_ *\\*z*")).toBe("<p>*x* _y_ <i>*z</i></p>");
});

test("parseDraftSections splits at headings and ignores text before the first", () => {
  expect(parseDraftSections("intro\n# One\r\na\n\nb\n## Two ##\n#not a heading")).toEqual([
    { title: "One", text: "a\n\nb" },
    { title: "Two", text: "#not a heading" },
  ]);
  expect(parseDraftSections("")).toEqual([]);
});

test("sectionsFromMarkdown leaves out empty sections and counts words", () => {
  expect(sectionsFromMarkdown("# One\ntwo *words*\n# Empty\n")).toEqual([
    { title: "One", html: "<p>two <i>words</i></p>", words: 2 },
  ]);
});

test("reassign sets one section and frees the scene from any other", () => {
  const start: SectionMatch[] = [
    { target: "1", status: "matched" },
    { target: "2", status: "check" },
  ];
  expect(reassign(start, 0, "2")).toEqual([
    { target: "2", status: "manual" },
    { target: "new", status: "new" },
  ]);
  expect(reassign(start, 0, "skip")).toEqual([{ target: "skip", status: "skip" }, start[1]]);
  expect(reassign(start, 0, "new")).toEqual([{ target: "new", status: "new" }, start[1]]);
});

describe("applyScrivenerImport", () => {
  const sections: DraftSection[] = [
    { title: "Into one", html: "<p>first text</p>", words: 2 },
    { title: "Fresh", html: "<p>second</p>", words: 1 },
    { title: "Skipped", html: "<p>third</p>", words: 1 },
  ];
  const assign: SectionMatch[] = [
    { target: "1", status: "matched" },
    { target: "new", status: "new" },
    { target: "skip", status: "skip" },
  ];
  const story = {
    ...emptyStory,
    chapters: [
      { id: "ch1", title: "" },
      { id: "ch2", title: "" },
    ],
    cards: [card({ id: "1", title: "One" }), card({ id: "2", title: "Two" })],
  };

  test("fills matched scenes and adds new ones to the last chapter", () => {
    const { cards } = applyScrivenerImport(story, sections, assign);
    expect(cards).toHaveLength(3);
    expect(cards[0]).toMatchObject({ title: "One", draft: "<p>first text</p>", words: 2 });
    expect(cards[1]).toBe(story.cards[1]);
    expect(cards[2]).toMatchObject({ title: "Fresh", chapterId: "ch2", act: null, words: 1 });
  });

  test("can rename matched scenes and place new ones", () => {
    const { cards } = applyScrivenerImport(story, sections, assign, true, false, {
      mode: "acts",
      begin: 80,
      end: 80,
    });
    expect(cards[0].title).toBe("Into one");
    expect(cards[2].act).toBe(1);
  });

  test("can remove untouched starter scenes, but not one that received text", () => {
    const starters = freshDefaultCards("ch1").slice(0, 2);
    const { cards } = applyScrivenerImport(
      { ...story, chapters: [], cards: starters },
      sections,
      [{ target: starters[0].id, status: "manual" }, assign[1], assign[2]],
      false,
      true,
    );
    expect(cards.map((c) => c.title)).toEqual(["Beginning", "Fresh"]);
    expect(cards[1].chapterId).toBeNull();
  });
});

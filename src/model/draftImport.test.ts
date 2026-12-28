import { describe, expect, test } from "vite-plus/test";
import { card } from "../testing/stories.ts";
import {
  autoMatchSections,
  editDistance,
  matchByTitle,
  matchedScenes,
  mdToDraftHtml,
  normTitle,
  parseDraftSections,
  reassign,
  sectionsFromFiles,
  sectionsFromMarkdown,
  titleSimilarity,
} from "./draftImport.ts";
import type { SectionMatch } from "./types.ts";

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

describe("sections from files", () => {
  const titles = (files: { name: string; text: string }[]) =>
    sectionsFromFiles(files).map((s) => s.title);

  test("one file has a section under each heading", () => {
    expect(titles([{ name: "book.md", text: "# One\na\n# Two\nb" }])).toEqual(["One", "Two"]);
  });

  test("one file without headings is one section", () => {
    expect(sectionsFromFiles([{ name: "The storm.txt", text: "It *rained*." }])).toEqual([
      { title: "The storm", html: "<p>It <i>rained</i>.</p>", words: 2 },
    ]);
    expect(titles([{ name: "empty.txt", text: " " }])).toEqual([]);
  });

  test("several files are a section each, in the order of their numbers", () => {
    const files = ["10 End.txt", "2 Middle.txt", "1 Start.txt"].map((name) => ({
      name,
      text: "# Heading\nx",
    }));
    expect(titles([...files, { name: "3.txt", text: "" }])).toEqual([
      "1 Start",
      "2 Middle",
      "10 End",
    ]);
  });
});

test("matchByTitle finds the same title, whatever its capitals and spaces", () => {
  const scenes = [card({ id: "a", title: "The  Storm" }), card({ id: "b", title: "Calm" })];
  const sections = [" the storm ", "THE STORM", "Storm", "calm"].map((title) => ({ title }));
  expect(matchByTitle(sections, scenes).map((m) => m.target)).toEqual(["a", "skip", "skip", "b"]);
});

test("matchedScenes leaves out new and skipped sections", () => {
  const matches = ["a", "new", "skip", "b"].map((target) => ({ target, status: "" }));
  expect(matchedScenes(matches)).toEqual(["a", "b"]);
});

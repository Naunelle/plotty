import { expect, test } from "vite-plus/test";
import { emptyStory } from "../../testing/stories.ts";
import { markdownToCards } from "../markdown.ts";
import { LinesSection } from "./section.ts";
import { SECTIONS } from "./sections.ts";

const themes = { ...emptyStory, themes: ["a", "b"] };

test("LinesSection writes one line per item, and just its heading when empty", () => {
  const section = new LinesSection("Themes", { write: (s) => s.themes, read: () => {} });
  expect(section.write(themes)).toBe("- a\n- b\n\n");
  expect(section.write(emptyStory)).toBe("\n\n");
});

test("LinesSection can be left out when empty", () => {
  const section = new LinesSection("T", { empty: null, write: (s) => s.themes, read: () => {} });
  expect(section.write(emptyStory)).toBeNull();
});

test("section names are unique, and the version comes first", () => {
  const names = SECTIONS.map((s) => s.name.toLowerCase());
  expect(new Set(names).size).toBe(names.length);
  expect(names[0]).toBe("formatversion");
});

test.each([
  ["Chapters", "- c1", { chapters: [{ id: "c1", title: "c1" }] }],
  ["ChapterColors", "- c1 | red\n- c2 | #aabbcc\n- c3", { chapterColors: { c2: "#aabbcc" } }],
  ["ThreadColors", "- Tide\n- Sea | #aabbcc", { threadColors: { Sea: "#aabbcc" } }],
  ["ThreadLanes", "- Tide |\n- Sea | 2", { threadLanes: { Sea: 2 } }],
  ["ThreadNotes", "- Tide | a | b", { threadNotes: { Tide: "a | b" } }],
  [
    "TagRefs",
    "- he | odd | t1,",
    { tagRefs: [{ text: "he", mode: "ignore", candidateTagIds: ["t1"] }] },
  ],
  ["Tags", "- | x\n- t1 | A%20b", { tagLib: [{ id: "t1", name: "A b", aliases: [], extra: [] }] }],
  ["TagResolutions", "- | x\n- c1 | he", { tagRes: [{ sceneId: "c1", ref: "he", tagId: "" }] }],
  [
    "CircleStages",
    "- only one",
    { circleStages: ["You", "Need", "Go", "Search", "Find", "Take", "Return", "Change"] },
  ],
  ["DichotomyHidden", "- true", { dichotomyHidden: true, dichotomyMidHidden: true }],
  ["WordGoal", "- 80,000 words", { wordGoal: 80000 }],
  ["BookNotes", "-   indented", { bookNotes: "  indented" }],
  ["ChapterNotes", "- c1\n- c2 | note", { chapterNotes: { c2: "note" } }],
  ["Parts", "- p1 | Gone | c9\n- p2", { parts: [] }],
  [
    "Ideas",
    "- \n- i1 | Place | 5 | x | odd | A%20b |  |  | red | more",
    {
      ideas: [{ id: "i1", x: 5, y: 0, status: "board", text: "A b", colour: "", extra: ["more"] }],
    },
  ],
])("%s copes with missing and damaged values", (name, lines, expected) => {
  expect(markdownToCards(`## ${name}\n${lines}\n`)).toMatchObject(expected);
});

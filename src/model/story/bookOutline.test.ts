import { describe, expect, test } from "vite-plus/test";
import { anyText } from "../../testing/matchers.ts";
import { card, emptyStory } from "../../testing/stories.ts";
import { Story } from "../story.ts";
import type { Part } from "../types.ts";

const part = (id: string, ...chapterIds: string[]): Part => ({ id, name: id, chapterIds });
const book = (parts: Part[], ids = ["1", "2", "3", "4"]) =>
  new Story({
    ...emptyStory,
    chapters: ids.map((id) => ({ id, title: `Chapter ${id}` })),
    parts,
  });
const order = (story: Story) => story.data.chapters.map((c) => c.id).join(" ");
/** The bands as text, such as "1 | A: 2 3 | 4". */
const outline = (story: Story) =>
  story.outline
    .bands()
    .map((b) => (b.partId ? `${b.name}: ` : "") + b.chs.join(" "))
    .join(" | ");

describe("drop", () => {
  const story = book([part("A", "2", "3")]);

  test("a chapter goes before another, into its part, and keeps its own data", () => {
    const next = story.outline.drop({ t: "ch", id: "1" }, { t: "card", id: "3" });
    expect(order(next)).toBe("2 1 3 4");
    expect(next.data.parts).toEqual([part("A", "2", "1", "3")]);
    expect(next.data.chapters[1]).toBe(story.data.chapters[0]);
  });

  test("a part goes with its last chapter, and so does its note", () => {
    const noted = book([part("A", "2"), part("B", "3")]).with({
      partNotes: { A: "gone", B: "kept" },
    });
    const next = noted.outline.drop({ t: "ch", id: "2" }, { t: "none" });
    expect(outline(next)).toBe("1 | B: 3 | 4 2");
    expect(next.data.partNotes).toEqual({ B: "kept" });
  });

  test("a new part takes the next free number", () => {
    const named = (...names: string[]) =>
      book(names.map((name, i) => ({ id: name, name, chapterIds: [String(i + 1)] }))).outline.drop(
        { t: "ch", id: "4" },
        { t: "new" },
      ).data.parts;
    expect(named("Part 1", "Part 3")?.at(-1)).toEqual({
      id: anyText,
      name: "Part 4",
      chapterIds: ["4"],
    });
    expect(named("Part 2")?.at(-1)?.name).toBe("Part 3");
    expect(named()?.at(-1)?.name).toBe("Part 1");
  });

  test("something dropped on itself changes nothing", () => {
    expect(story.outline.drop({ t: "ch", id: "1" }, { t: "card", id: "1" })).toBe(story);
    expect(story.outline.drop({ t: "part", key: "A" }, { t: "band", key: "A" })).toBe(story);
  });

  test("the first change puts together a part that was spread out", () => {
    const spread = book([part("A", "1", "3")]);
    expect(outline(spread)).toBe("A: 1 3 | 2 4");
    expect(order(spread.outline.drop({ t: "ch", id: "4" }, { t: "card", id: "2" }))).toBe(
      "1 3 4 2",
    );
  });
});

describe("stepChapter", () => {
  const walk = (parts: Part[], id: string, by: -1 | 1, steps: number) => {
    let story = book(parts);
    return Array.from({ length: steps }, () => {
      story = story.outline.stepChapter(id, by);
      return outline(story);
    });
  };

  test("a chapter passes the others in its part, then goes into the next part", () => {
    expect(walk([part("A", "1", "2", "3")], "1", 1, 4)).toEqual([
      "A: 2 1 3 | 4",
      "A: 2 3 1 | 4",
      "A: 2 3 | 1 4",
      "A: 2 3 | 4 1",
    ]);
  });

  test("it goes back the same way", () => {
    expect(walk([part("A", "1", "2")], "4", -1, 4)).toEqual([
      "A: 1 2 | 4 3",
      "A: 1 2 4 | 3",
      "A: 1 4 2 | 3",
      "A: 4 1 2 | 3",
    ]);
  });

  test("nothing happens at the ends of the book, or for a chapter that isn't there", () => {
    const story = book([]);
    expect(story.outline.stepChapter("1", -1)).toBe(story);
    expect(story.outline.stepChapter("4", 1)).toBe(story);
    expect(story.outline.stepChapter("?", 1)).toBe(story);
  });
});

describe("stepBand", () => {
  const story = book([part("A", "2"), part("B", "3")]);

  test("a part passes the next band with all its chapters", () => {
    expect(outline(story.outline.stepBand("A", 1))).toBe("1 | B: 3 | A: 2 | 4");
    expect(outline(story.outline.stepBand("A", -1))).toBe("A: 2 | 1 | B: 3 | 4");
  });

  test("bands without a part that meet become one", () => {
    expect(outline(story.outline.stepBand("B", 1))).toBe("1 | A: 2 | 4 | B: 3");
    expect(outline(book([part("A", "2")]).outline.stepBand("A", 1))).toBe("1 3 4 | A: 2");
  });

  test("nothing happens at the ends of the book, or for a band that isn't there", () => {
    expect(story.outline.stepBand("np-1", -1)).toBe(story);
    expect(story.outline.stepBand("np-4", 1)).toBe(story);
    expect(story.outline.stepBand("?", 1)).toBe(story);
    expect(story.outline.stepBand("?", -1)).toBe(story);
  });
});

test("sizes counts the scenes and words of each chapter", () => {
  const story = book([], ["1", "2"]).with({
    cards: [
      card({ chapterId: "1", act: 1, words: 100 }),
      card({ chapterId: "1", act: 2 }),
      card({ chapterId: "1", act: null, words: 20 }),
      card({ chapterId: null, words: 5 }),
      card({ chapterId: "gone", words: 5 }),
    ],
  });
  expect([...story.outline.sizes()]).toEqual([
    ["1", { placed: 2, unplaced: 1, words: 120 }],
    ["2", { placed: 0, unplaced: 0, words: 0 }],
  ]);
});

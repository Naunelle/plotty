import { describe, expect, test } from "vite-plus/test";
import { anyText } from "../testing/matchers.ts";
import { card, emptyStory } from "../testing/stories.ts";
import {
  autoDistributeGaps,
  bookDrop,
  chronoOrderMap,
  filterByChapter,
  freshDefaultCards,
  freshDefaultChapters,
  getPlacedInOrder,
  inScope,
  moveByOne,
  nudgeWithActAdoption,
  numberThreadSteps,
  relocateCard,
  scopeFirst,
  scopeIds,
  scopeOf,
  scopeSingle,
  scopeWithout,
  starterCardIds,
} from "./cards.ts";
import type { Card } from "./types.ts";

const ids = (cards: Card[]) => cards.map((c) => c.id).join(" ");
const scene = (id: string, over: Partial<Card> = {}) => card({ id, act: 1, ...over });

describe("a new story", () => {
  test("freshDefaultChapters makes one chapter", () => {
    expect(freshDefaultChapters()).toEqual([{ id: anyText, title: "Chapter 1" }]);
  });

  test("freshDefaultCards makes seven placed scenes in the chapter", () => {
    const cards = freshDefaultCards("ch9");
    expect(cards.map((c) => c.title)).toEqual([
      "Beginning",
      "Inciting Incident",
      "Rising Action",
      "Climax",
      "Falling Action",
      "Resolution",
      "Loose Ends",
    ]);
    expect(cards.every((c) => c.act === 1 && c.chapterId === "ch9" && c.text === "")).toBe(true);
    expect(new Set(cards.map((c) => c.id)).size).toBe(7);
  });

  test("starterCardIds finds only starter scenes that nobody has touched", () => {
    const fresh = freshDefaultCards("ch1");
    expect(starterCardIds(fresh)).toEqual(fresh.map((c) => c.id));
    const changes: Partial<Card>[] = [
      { title: "My own" },
      { act: null },
      { gapIndex: 0 },
      { placeholder: "Mine" },
      { text: "x" },
      { notes: "x" },
      { draft: "x" },
      { tags: [{ id: "t", type: "Mood" }] },
      { customColor: "#fff" },
      { major: true },
      { critique: [{ id: "n", text: "", thread: "", quote: "" }] },
      { words: 5 },
      { wordTarget: 5 },
      { stickers: [{ k: "q" }] },
    ];
    for (const change of changes) {
      expect(starterCardIds([{ ...fresh[0], ...change }]), JSON.stringify(change)).toEqual([]);
    }
    expect(starterCardIds(null)).toEqual([]);
  });
});

describe("chapter scope", () => {
  test("scopeIds lists the chapters, or null for the whole book", () => {
    expect(scopeIds("all")).toBeNull();
    expect(scopeIds(null)).toBeNull();
    expect(scopeIds("a")).toEqual(["a"]);
    expect(scopeIds(["a", "b"])).toEqual(["a", "b"]);
  });

  test("inScope", () => {
    expect(inScope("all", null)).toBe(true);
    expect(inScope(undefined, "a")).toBe(true);
    expect(inScope("a", "a")).toBe(true);
    expect(inScope("a", "b")).toBe(false);
    expect(inScope(["a", "b"], "b")).toBe(true);
    expect(inScope(["a", "b"], "c")).toBe(false);
    expect(inScope(["a", "b"], null)).toBe(false);
  });

  test("scopeFirst", () => {
    expect(scopeFirst("all")).toBeNull();
    expect(scopeFirst("a")).toBe("a");
    expect(scopeFirst(["b", "a"])).toBe("b");
    expect(scopeFirst([])).toBeNull();
  });

  test("scopeSingle is set only when exactly one chapter is chosen", () => {
    expect(scopeSingle("all")).toBeNull();
    expect(scopeSingle("a")).toBe("a");
    expect(scopeSingle(["a"])).toBe("a");
    expect(scopeSingle(["a", "b"])).toBeNull();
  });

  test("scopeOf turns a list into the shortest scope", () => {
    expect(scopeOf([])).toBe("all");
    expect(scopeOf(["a"])).toBe("a");
    expect(scopeOf(["a", "b"])).toEqual(["a", "b"]);
  });

  test("scopeWithout", () => {
    expect(scopeWithout(["a", "b"], "a")).toBe("b");
    expect(scopeWithout("a", "a")).toBe("all");
    expect(scopeWithout("a", "b")).toBe("a");
    expect(scopeWithout("all", "a")).toBe("all");
  });

  test("filterByChapter", () => {
    const cards = [scene("1"), scene("2", { chapterId: "ch2" }), scene("3", { chapterId: null })];
    expect(filterByChapter(cards, "all")).toBe(cards);
    expect(ids(filterByChapter(cards, "ch2"))).toBe("2");
    expect(ids(filterByChapter(cards, ["ch1", "ch2"]))).toBe("1 2");
  });
});

describe("story order", () => {
  const chapters = [
    { id: "ch2", title: "" },
    { id: "ch1", title: "" },
  ];
  const cards = [scene("1"), scene("2", { chapterId: "ch2" }), scene("3", { act: null })];

  test("getPlacedInOrder follows the chapters and leaves out unplaced scenes", () => {
    expect(ids(getPlacedInOrder(cards, chapters))).toBe("2 1");
    expect(ids(getPlacedInOrder(cards))).toBe("1 2");
    expect(ids(getPlacedInOrder(cards, []))).toBe("1 2");
  });

  test("chronoOrderMap numbers placed scenes first, then the rest", () => {
    expect(chronoOrderMap(cards, chapters)).toEqual({ 2: 0, 1: 1, 3: 2 });
  });

  test("numberThreadSteps sorts by story order and puts unknown scenes last", () => {
    const steps = [{ cardId: "x" }, { cardId: "b" }, { cardId: "a" }];
    expect(numberThreadSteps(steps, { a: 0, b: 1 })).toEqual([
      { cardId: "a", step: 1 },
      { cardId: "b", step: 2 },
      { cardId: "x", step: 3 },
    ]);
  });
});

describe("moving scenes", () => {
  test("nudgeWithActAdoption swaps neighbours and stops at the ends", () => {
    const list = [scene("1"), scene("2")];
    expect(ids(nudgeWithActAdoption(list, 0, 1))).toBe("2 1");
    expect(nudgeWithActAdoption(list, 0, -1)).toBe(list);
    expect(nudgeWithActAdoption(list, 1, 1)).toBe(list);
  });

  test("nudgeWithActAdoption places an unplaced scene like its new neighbour", () => {
    const loose = scene("x", { act: null });
    expect(nudgeWithActAdoption([loose, scene("1", { act: 2 })], 0, 1)[1].act).toBe(2);
    expect(nudgeWithActAdoption([scene("1", { act: 3 }), loose], 1, -1)[0].act).toBe(3);
    expect(nudgeWithActAdoption([loose, scene("1", { act: null })], 0, 1)[1].act).toBeNull();
  });

  test("relocateCard moves before or after another scene, or to the end", () => {
    const list = [scene("1", { trackAngle: 40 }), scene("2"), scene("3")];
    const before = relocateCard(list, "1", { act: 1, chapterId: "ch5", beforeId: "3" });
    expect(ids(before)).toBe("2 1 3");
    expect(before[1]).toMatchObject({ chapterId: "ch5", act: 1, trackAngle: null });
    expect(ids(relocateCard(list, "1", { act: 1, afterId: "2" }))).toBe("2 1 3");
    expect(ids(relocateCard(list, "1", { act: 1 }))).toBe("2 3 1");
    expect(ids(relocateCard(list, "1", { act: 1, beforeId: "?" }))).toBe("2 3 1");
    expect(ids(relocateCard(list, "1", { act: 1, afterId: "?" }))).toBe("2 3 1");
  });

  test("relocateCard keeps the chapter and wheel position when it isn't told otherwise", () => {
    const [, moved] = relocateCard([scene("1", { trackAngle: 40 }), scene("2")], "1", {
      act: null,
    });
    expect(moved).toMatchObject({ id: "1", chapterId: "ch1", trackAngle: 40, act: null });
  });

  test("relocateCard ignores an unknown scene or a drop on itself", () => {
    const list = [scene("1"), scene("2")];
    expect(relocateCard(list, "?", { act: 1 })).toBe(list);
    expect(relocateCard(list, "1", { act: 1, beforeId: "1" })).toBe(list);
    expect(relocateCard(list, "1", { act: 1, afterId: "1" })).toBe(list);
  });

  const story = {
    ...emptyStory,
    chapters: [
      { id: "ch1", title: "" },
      { id: "ch2", title: "" },
    ],
    cards: [scene("1"), scene("2"), scene("3", { chapterId: "ch2" })],
  };

  test("bookDrop takes the chapter and act of the scene it is dropped on", () => {
    const after = bookDrop(story, "1", "3", "after");
    expect(ids(after.cards)).toBe("2 3 1");
    expect(after.cards[2]).toMatchObject({ chapterId: "ch2", act: 1 });
    expect(ids(bookDrop(story, "3", "1", "before").cards)).toBe("3 1 2");
    expect(bookDrop(story, "1", "3", "after", true).cards[2].act).toBeNull();
  });

  test("bookDrop ignores unknown scenes and a drop on itself", () => {
    expect(bookDrop(story, "1", "1", "after")).toBe(story);
    expect(bookDrop(story, "?", "1", "after")).toBe(story);
    expect(bookDrop(story, "1", "?", "after")).toBe(story);
  });

  test("moveByOne moves the chosen scenes together, across chapters", () => {
    expect(ids(moveByOne(story, ["1"], 1).cards)).toBe("2 1 3");
    expect(ids(moveByOne(story, ["1", "2"], 1).cards)).toBe("3 1 2");
    expect(ids(moveByOne(story, ["2", "3"], -1).cards)).toBe("2 3 1");
    expect(moveByOne(story, ["1", "2"], -1)).toBe(story);
  });

  test("autoDistributeGaps shares scenes between eight gaps, the first ones taking the extra", () => {
    const list = Array.from({ length: 10 }, (_, i) => scene(`s${i}`));
    expect(Object.values(autoDistributeGaps(list))).toEqual([0, 0, 1, 1, 2, 3, 4, 5, 6, 7]);
    expect(autoDistributeGaps(list.slice(0, 2))).toEqual({ s0: 0, s1: 1 });
    expect(autoDistributeGaps([])).toEqual({});
  });
});

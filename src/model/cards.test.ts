import { describe, expect, test } from "vite-plus/test";
import { anyText } from "../testing/matchers.ts";
import { card } from "../testing/stories.ts";
import {
  autoDistributeGaps,
  blankCard,
  filterByChapter,
  freshDefaultCards,
  freshDefaultChapters,
  inScope,
  isStarter,
  scopeFirst,
  scopeIds,
  scopeOf,
  scopeSingle,
  scopeWithout,
} from "./cards.ts";
import type { Card } from "./types.ts";

test("blankCard is an unplaced, empty scene with its own id", () => {
  expect(blankCard({ title: "New" })).toEqual({
    ...card(),
    id: anyText,
    title: "New",
    chapterId: null,
  });
  expect(blankCard({ id: "mine" }).id).toBe("mine");
});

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

  test("isStarter knows starter scenes that nobody has touched", () => {
    const fresh = freshDefaultCards("ch1");
    expect(fresh.every(isStarter)).toBe(true);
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
      expect(isStarter({ ...fresh[0], ...change }), JSON.stringify(change)).toBe(false);
    }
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

test("autoDistributeGaps shares scenes between eight gaps, the first ones taking the extra", () => {
  const list = Array.from({ length: 10 }, (_, i) => scene(`s${i}`));
  expect(Object.values(autoDistributeGaps(list))).toEqual([0, 0, 1, 1, 2, 3, 4, 5, 6, 7]);
  expect(autoDistributeGaps(list.slice(0, 2))).toEqual({ s0: 0, s1: 1 });
  expect(autoDistributeGaps([])).toEqual({});
});

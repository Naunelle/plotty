import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import { Story } from "../story.ts";
import type { Card, Chapter } from "../types.ts";

const ids = (cards: Card[]) => cards.map((c) => c.id).join(" ");
const scene = (id: string, over: Partial<Card> = {}) => card({ id, act: 1, ...over });
const orderOf = (cards: Card[], chapters: Chapter[] = []) =>
  new Story({ ...emptyStory, cards, chapters }).order;

const chapters = [
  { id: "ch2", title: "" },
  { id: "ch1", title: "" },
];
const cards = [scene("1"), scene("2", { chapterId: "ch2" }), scene("3", { act: null })];

test("placed follows the chapters and leaves out unplaced scenes", () => {
  expect(ids(orderOf(cards, chapters).placed())).toBe("2 1");
  expect(ids(orderOf(cards).placed())).toBe("1 2");
});

test("positions numbers placed scenes first, then the rest", () => {
  expect(orderOf(cards, chapters).positions()).toEqual({ 2: 0, 1: 1, 3: 2 });
});

test("placed and positions also work on some of the scenes", () => {
  const order = orderOf(cards, chapters);
  expect(ids(order.placed(cards.slice(0, 1)))).toBe("1");
  expect(order.positions(cards.slice(1))).toEqual({ 2: 0, 3: 1 });
});

test("sort puts things in story order, with unknown scenes last in the order they were", () => {
  const order = orderOf([scene("a"), scene("b")]);
  expect(order.sort(["y", "b", "x", "a"], (id) => id)).toEqual(["a", "b", "y", "x"]);
});

test("number counts a thread's steps in story order", () => {
  const steps = [{ cardId: "x" }, { cardId: "b" }, { cardId: "a" }];
  expect(orderOf([scene("a"), scene("b")]).number(steps)).toEqual([
    { cardId: "a", step: 1 },
    { cardId: "b", step: 2 },
    { cardId: "x", step: 3 },
  ]);
});

test("places numbers the scenes of each chapter, in story order", () => {
  const all = [
    ...cards,
    scene("4", { chapterId: null }),
    scene("5", { chapterId: "gone" }),
    scene("6"),
  ];
  const titled = [chapters[0], { id: "ch1", title: "One" }];
  expect([...orderOf(all, titled).places()]).toEqual([
    ["2", { chapter: "Untitled chapter", number: 1 }],
    ["1", { chapter: "One", number: 1 }],
    ["6", { chapter: "One", number: 2 }],
    ["3", { chapter: "One", number: 3 }],
    ["4", { chapter: "No chapter", number: 1 }],
    ["5", { chapter: "No chapter", number: 2 }],
  ]);
});

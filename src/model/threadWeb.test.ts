import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../testing/stories.ts";
import { Story } from "./story.ts";
import { threadWeb } from "./threadWeb.ts";
import type { StoryState } from "./types.ts";

const scene = (id: string, ...threads: string[]) =>
  card({
    id,
    act: 1,
    title: `Scene ${id}`,
    tags: threads.map((note) => ({ id: `${id}-${note}`, type: "Thread", role: "auto", note })),
  });
const webOf = (over: Partial<StoryState>, positions: Record<string, number>) => {
  const story = new Story({ ...emptyStory, ...over }).threads.settle();
  return threadWeb(story.threads.all(), positions);
};

const threads = ["Tide", "Letter"];
const cards = [scene("a", "Tide"), scene("b", "Tide", "Letter"), scene("c", "Letter")];

test("scenes go from left to right, and threads meet halfway between their rows", () => {
  const web = webOf({ threads, cards }, { a: 0, b: 1, c: 2 });
  expect(web.dots.map(({ cardId, title, x, y }) => ({ cardId, title, x, y }))).toEqual([
    { cardId: "a", title: "Scene a", x: 90, y: 50 },
    { cardId: "b", title: "Scene b", x: 230, y: 82 },
    { cardId: "c", title: "Scene c", x: 370, y: 114 },
  ]);
  expect(web.dots[1].meets.map(({ thread, stop }) => `${thread.data.name}: ${stop.label}`)).toEqual(
    ["Tide: End", "Letter: Start"],
  );
  expect(
    web.lines.map(({ thread, y, dots }) => [thread.data.name, y, dots.map((d) => d.cardId)]),
  ).toEqual([
    ["Tide", 50, ["a", "b"]],
    ["Letter", 114, ["b", "c"]],
  ]);
  expect(web).toMatchObject({ width: 680, height: 154 });
});

test("the positions decide the order, whichever thread comes first", () => {
  const web = webOf({ threads, cards }, { a: 2, b: 1, c: 0 });
  expect(web.dots.map((d) => d.cardId)).toEqual(["c", "b", "a"]);
  expect(web.lines[0].dots.map((d) => d.cardId)).toEqual(["b", "a"]);
});

test("it grows with the scenes and with the rows", () => {
  const many = Array.from({ length: 7 }, (_, i) => scene(`${i}`, "Tide"));
  const positions = Object.fromEntries(many.map((c, i) => [c.id, i]));
  const web = webOf({ threads: ["Tide"], cards: many, threadLanes: { Tide: 3 } }, positions);
  expect(web).toMatchObject({ width: 1020, height: 282 });
});

test("a scene that is linked twice to one thread is no meeting", () => {
  const twice = webOf({ threads, cards: [scene("a", "Tide", "Tide")] }, { a: 0 });
  expect(twice.dots.map((d) => d.meets.length)).toEqual([1]);
});

test("without threads there is nothing in it", () => {
  expect(webOf({}, {})).toEqual({ lines: [], dots: [], width: 680, height: 90 });
});

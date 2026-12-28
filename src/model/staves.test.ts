import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../testing/stories.ts";
import { intensityAt, isSameNote, staveChart, xAtBeat } from "./staves.ts";
import { Story } from "./story.ts";
import type { CardTag, StoryState } from "./types.ts";

const link = (note: string, role: string, intensity?: number): CardTag => ({
  id: `${note}${role}`,
  type: "Thread",
  role,
  note,
  ...(intensity && { intensity }),
});
const scene = (id: string, chapterId: string, ...tags: CardTag[]) =>
  card({ id, act: 1, chapterId, title: `Scene ${id}`, tags });

const story: StoryState = {
  ...emptyStory,
  chapters: [
    { id: "one", title: "One" },
    { id: "two", title: "Two" },
  ],
  threads: ["Tide", "Unused", "Letter"],
  threadColors: { Tide: "#112233" },
  // The file lists chapter Two first.
  cards: [
    scene("c", "two", link("Tide", "payoff", 5)),
    scene("a", "one", link("Tide", "setup", 1), link("Letter", "setup")),
    scene("b", "one"),
  ],
};
const chartOf = (over: Partial<StoryState> = {}, scope: "all" | string[] = "all") =>
  staveChart(new Story({ ...story, ...over }), scope);

test("each thread with scenes is a stave, with its scenes in story order", () => {
  const { staves } = chartOf();
  expect(staves.map((s) => [s.name, s.lines])).toEqual([
    ["Tide", [56, 64, 72, 80, 88]],
    ["Letter", [134, 142, 150, 158, 166]],
  ]);
  expect(staves[0].colour).toBe("#112233");
  expect(staves[0].notes).toEqual([
    {
      cardId: "a",
      thread: "Tide",
      title: "Scene a",
      role: "setup",
      intensity: 1,
      column: 0,
      x: 150,
      y: 88,
    },
    {
      cardId: "c",
      thread: "Tide",
      title: "Scene c",
      role: "payoff",
      intensity: 5,
      column: 2,
      x: 238,
      y: 56,
    },
  ]);
});

test("a note that was never set sits on the middle line", () => {
  expect(chartOf().staves[1].notes).toMatchObject([{ intensity: null, y: 150 }]);
});

test("chapters have a title over their scenes, and a line where they start", () => {
  expect(chartOf().chapters).toEqual([
    { title: "One", start: 128, middle: 172 },
    { title: "Two", start: 216, middle: 238 },
  ]);
});

test("the energy of a scene adds up its threads, and the highest fills the strip", () => {
  // Scene a has 1 and a note that was never set, b has none, and c has 5.
  expect(chartOf().energy).toEqual({
    top: 218,
    bottom: 288,
    points: [
      { x: 150, y: 288 - (4 / 5) * 70 },
      { x: 194, y: 288 },
      { x: 238, y: 218 },
    ],
  });
});

test("only the chosen chapters show", () => {
  const chart = chartOf({}, ["two"]);
  expect(chart.columns.map((c) => c.card.id)).toEqual(["c"]);
  expect(chart.staves.map((s) => s.name)).toEqual(["Tide"]);
});

test("it grows with the scenes and with the staves", () => {
  expect(chartOf()).toMatchObject({ width: 680, height: 338 });
  const cards = Array.from({ length: 20 }, (_, i) => scene(`${i}`, "one", link("Tide", "step")));
  expect(chartOf({ cards })).toMatchObject({ width: 1060, height: 260 });
});

test("a scene that is linked twice to one thread is one note", () => {
  const twice = scene("a", "one", link("Tide", "step"), link("Tide", "setup", 2));
  expect(chartOf({ cards: [twice] }).staves[0].notes).toMatchObject([
    { role: "setup", intensity: 2 },
  ]);
});

test("a thread that isn't in the story's list has a stave too, whatever its links lack", () => {
  const cards = [scene("a", "one", { id: "x", type: "Thread" }, link("Lost", "other"))];
  expect(chartOf({ cards }).staves.map((s) => [s.name, s.notes[0].role])).toEqual([
    ["", ""],
    ["Lost", "other"],
  ]);
});

test("without threads there are no staves", () => {
  expect(chartOf({ cards: [], threads: [] })).toMatchObject({ staves: [], columns: [] });
});

test("a height on a stave gives the intensity there, never beyond its ends", () => {
  const [tide] = chartOf().staves;
  expect([0, 56, 60, 71, 88, 400].map((y) => intensityAt(tide, y))).toEqual([5, 5, 4.5, 3, 1, 1]);
});

test("the moving line is at each scene on its beat", () => {
  expect([0, 0.5, 2].map(xAtBeat)).toEqual([150, 172, 238]);
});

test("a note is a scene in a thread", () => {
  const note = { cardId: "a", thread: "Tide" };
  expect(isSameNote(note, { ...note })).toBe(true);
  expect(isSameNote(note, { ...note, thread: "Letter" })).toBe(false);
  expect(isSameNote(note, { ...note, cardId: "b" })).toBe(false);
});

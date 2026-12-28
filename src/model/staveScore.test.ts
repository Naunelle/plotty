import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../testing/stories.ts";
import { SCALES, staveScore } from "./staveScore.ts";
import { staveChart } from "./staves.ts";
import { Story } from "./story.ts";

const [major, minor] = SCALES;
const link = (note: string, role: string, intensity?: number) => ({
  id: note,
  type: "Thread",
  role,
  note,
  intensity,
});
const chartOf = (...scenes: ReturnType<typeof link>[][]) =>
  staveChart(
    new Story({
      ...emptyStory,
      cards: scenes.map((tags, i) => card({ id: `${i}`, act: 1, tags })),
    }),
    "all",
  );
const chart = chartOf(
  [link("Tide", "setup", 1), link("Letter", "setup")],
  [],
  [link("Tide", "payoff", 5)],
);
const playing = { scale: major, tempo: 120, isMuted: () => false };

test("each scene is a beat, and the end of a thread is louder and longer", () => {
  expect(staveScore(chart, playing)).toEqual({
    beat: 0.5,
    beats: 4,
    tones: [
      { wave: "triangle", frequency: 261.63, volume: 0.12, start: 0, length: 0.45 },
      {
        wave: "triangle",
        frequency: 261.63 * 2 ** (14 / 12),
        volume: 0.2,
        start: 1,
        length: 1,
      },
      // Never set, so it sounds like a 3.
      { wave: "sine", frequency: 261.63 * 2 ** (7 / 12), volume: 0.12, start: 0, length: 0.45 },
    ],
  });
});

test("a scale changes the notes, and has one for each intensity", () => {
  const scenes = chartOf(
    ...[1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((n) => [link("Tide", "step", n)]),
  );
  const semitones = (scale: typeof major) =>
    staveScore(scenes, { ...playing, scale }).tones.map((t) =>
      Math.round(Math.log2(t.frequency / 261.63) * 12),
    );
  expect(semitones(major)).toEqual([0, 2, 4, 5, 7, 9, 11, 12, 14]);
  expect(semitones(minor)).toEqual([0, 2, 3, 5, 7, 8, 10, 12, 14]);
});

test("a muted thread is silent, and the others keep their own sound", () => {
  const { tones } = staveScore(chart, { ...playing, isMuted: (name) => name === "Tide" });
  expect(tones.map((t) => t.wave)).toEqual(["sine"]);
});

test("the rougher sounds are quieter, and the fifth thread starts over", () => {
  const five = chartOf(["a", "b", "c", "d", "e"].map((name) => link(name, "step", 3)));
  expect(staveScore(five, playing).tones.map((t) => [t.wave, t.volume])).toEqual([
    ["triangle", 0.12],
    ["sine", 0.12],
    ["square", 0.06],
    ["sawtooth", 0.06],
    ["triangle", 0.12],
  ]);
});

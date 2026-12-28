import { describe, expect, test } from "vite-plus/test";
import { anyText } from "../../testing/matchers.ts";
import type { CardTag } from "../../model/types.ts";
import { FORMAT_VERSION, escapingOf } from "./escaping.ts";
import { readTag, writeTag } from "./tagKinds.ts";

const read = (line: string) => readTag(line, escapingOf(FORMAT_VERSION));

describe("each kind of tag is written on one line and read back", () => {
  test.each<[string, Omit<CardTag, "id">]>([
    ["TagLink | t1 |  | ", { type: "TagLink", tagId: "t1" }],
    [
      "TagLink | t1 | Zo%C3%AB | a%20%7C%20b | later | fields",
      {
        type: "TagLink",
        tagId: "t1",
        anchor: "Zoë",
        comment: "a | b",
        extra: ["later", "fields"],
      },
    ],
    ["Thread | setup | Tide | ", { type: "Thread", role: "setup", note: "Tide" }],
    [
      "Thread | step | A \\p B | 2.5 | why%3F",
      { type: "Thread", role: "step", note: "A | B", intensity: 2.5, comment: "why?" },
    ],
    [
      "Thread | step | Tide |  |  | viaNote",
      { type: "Thread", role: "step", note: "Tide", viaNote: true },
    ],
    [
      "Mood | Old Tom | down | Sad\\nand wet",
      { type: "Mood", char: "Old Tom", direction: "down", note: "Sad\nand wet" },
    ],
  ])("%s", (line, tag) => {
    expect(writeTag({ id: "x", ...tag })).toBe(line);
    expect(read(line)).toEqual({ id: anyText, ...tag });
  });
});

test("a label without details points up", () => {
  expect(writeTag({ id: "x", type: "Goal" })).toBe("Goal |  | up | ");
  expect(read("Goal")).toEqual({ id: anyText, type: "Goal", char: "", direction: "up", note: "" });
});

test("a thread's intensity is rounded to a half, and must be from 1 to 5", () => {
  const intensity = (v: string) => read(`Thread | step | Tide | ${v}`).intensity;
  expect(["2.3", "0.5", "6", "x"].map(intensity)).toEqual([2.5, undefined, undefined, undefined]);
});

test("a thread comment that can't be decoded is left out", () => {
  expect(read("Thread | step | Tide | | 50%").comment).toBeUndefined();
});

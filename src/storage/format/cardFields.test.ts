import { expect, test } from "vite-plus/test";
import { card } from "../../testing/stories.ts";
import { readCards, writeCard } from "./cardFields.ts";
import { FORMAT_VERSION, escapingOf } from "./escaping.ts";

const read = (text: string) => readCards(text.split("\n"), escapingOf(FORMAT_VERSION));

const full = card({
  id: "c1",
  act: 1,
  gapIndex: 3,
  title: "Start",
  text: "two\nlines",
  notes: "note",
  draft: "draft",
  major: true,
  customColor: "#eea6c3",
  words: 12,
  wordTarget: 900,
  trackAngle: 12.5,
  stickers: [{ k: "q" }],
  critique: [{ id: "n1", text: "a", thread: "", quote: "b" }],
});

test("a scene is a heading and one line for each field", () => {
  expect(writeCard(full)).toBe(
    [
      "### Start",
      "- id: c1",
      "- chapterId: ch1",
      "- act: 1",
      "- gapIndex: 3",
      "- major: true",
      "- color: #eea6c3",
      "- words: 12",
      "- wordTarget: 900",
      "- stickers: q",
      "- trackAngle: 12.5",
      "- placeholder: What change turns the plot?",
      "- text: two\\nlines",
      "- notes: note",
      "- draft: draft",
      "- critique:",
      '  - {"id":"n1","text":"a","thread":"","quote":"b"}',
      "- tags:",
      "",
      "---",
      "",
      "",
    ].join("\n"),
  );
  expect(read(writeCard(full))).toEqual([full]);
});

test("stickers, text and passage notes are left out when there are none", () => {
  expect(writeCard(card())).not.toMatch(/stickers|draft|critique/);
});

test("missing or damaged values fall back to a blank scene", () => {
  const [c] = read(
    "### A\n- id:\n- act: \n- trackAngle: x\n- words: none\n- placeholder:\n- major: yes\n- odd: 1",
  );
  expect(c.id).not.toBe("");
  expect(c).toMatchObject({
    title: "A",
    act: null,
    trackAngle: null,
    words: null,
    placeholder: "What change turns the plot?",
    major: false,
  });
});

test("lines under a list belong to it until the next field", () => {
  const [c] = read(
    '### A\n- tags:\n  - Mood | | up | x\n- critique:\n  - {"id":7}\n  - {bad\n  - 5\n- values:\n  - Mood\n- legacyAct: 2\n  - Mood',
  );
  expect(c.tags.map((t) => t.note)).toEqual(["x"]);
  expect(c.critique).toEqual([{ id: "7", text: "", thread: "", quote: "" }]);
});

test("lines before the first scene and after its end are ignored", () => {
  expect(read("- id: 1\n### A\n---\n- text: x\n### B").map((c) => [c.title, c.text])).toEqual([
    ["A", ""],
    ["B", ""],
  ]);
});

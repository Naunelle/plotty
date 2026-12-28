import { describe, expect, test } from "vite-plus/test";
import { anyText } from "../testing/matchers.ts";
import { mergeNoPart, structureBands, structureDrop } from "./structure.ts";
import type { Band } from "./types.ts";

const loose = (...chs: string[]): Band => ({ key: "np-" + chs[0], partId: null, name: null, chs });
const part = (id: string, ...chs: string[]): Band => ({ key: id, partId: id, name: id, chs });
const chapters = ["a", "b", "c", "d"].map((id) => ({ id, title: id }));

test("structureBands groups chapters by part and runs of loose chapters", () => {
  const parts = [
    { id: "P", name: "P", chapterIds: ["b", "d"] },
    { id: "Q", name: "Q", chapterIds: [] },
  ];
  expect(structureBands(chapters, parts)).toEqual([loose("a"), part("P", "b", "d"), loose("c")]);
  expect(structureBands(chapters)).toEqual([loose("a", "b", "c", "d")]);
  expect(structureBands([], [])).toEqual([]);
});

test("mergeNoPart joins neighbouring loose runs without changing its input", () => {
  const bands = [loose("a"), loose("b"), part("P", "c"), loose("d")];
  expect(mergeNoPart(bands)).toEqual([loose("a", "b"), part("P", "c"), loose("d")]);
  expect(bands[0].chs).toEqual(["a"]);
});

describe("structureDrop", () => {
  const bands = [loose("a", "b"), part("P", "c"), part("Q", "d")];

  test("a chapter dropped on a chapter goes in front of it", () => {
    expect(structureDrop(bands, { t: "ch", id: "a" }, { t: "card", id: "c" })).toEqual(
      [loose("b"), part("P", "a", "c"), part("Q", "d")].map((b, i) =>
        i ? b : { ...b, key: "np-a" },
      ),
    );
  });

  test("a chapter dropped on a part goes to its end, and an emptied part goes away", () => {
    expect(structureDrop(bands, { t: "ch", id: "d" }, { t: "band", key: "P" })).toEqual([
      loose("a", "b"),
      part("P", "c", "d"),
    ]);
  });

  test("a chapter can start a new part", () => {
    const next = structureDrop(bands, { t: "ch", id: "a" }, { t: "new" }, "Fresh");
    expect(next[3]).toEqual({
      key: next[3].partId,
      partId: anyText,
      name: "Fresh",
      chs: ["a"],
    });
    expect(structureDrop(bands, { t: "ch", id: "a" }, { t: "new" })[3].name).toBeNull();
  });

  test("a chapter dropped nowhere leaves its part", () => {
    expect(structureDrop(bands, { t: "ch", id: "c" }, { t: "none" })).toEqual([
      loose("a", "b"),
      part("Q", "d"),
      loose("c"),
    ]);
  });

  test("a part dropped on another goes in front of it", () => {
    expect(structureDrop(bands, { t: "part", key: "Q" }, { t: "band", key: "P" })).toEqual([
      loose("a", "b"),
      part("Q", "d"),
      part("P", "c"),
    ]);
  });

  test("removing a part keeps its chapters and joins them to loose neighbours", () => {
    expect(structureDrop(bands, { t: "unpart", key: "P" }, { t: "none" })).toEqual([
      loose("a", "b", "c"),
      part("Q", "d"),
    ]);
  });

  test("drops that make no sense change nothing", () => {
    const same = (
      ...args: [Parameters<typeof structureDrop>[1], Parameters<typeof structureDrop>[2]]
    ) => expect(structureDrop(bands, ...args)).toBe(bands);
    same({ t: "ch", id: "a" }, { t: "card", id: "a" });
    same({ t: "ch", id: "a" }, { t: "card", id: "?" });
    same({ t: "ch", id: "a" }, { t: "band", key: "?" });
    same({ t: "part", key: "?" }, { t: "band", key: "P" });
    same({ t: "part", key: "P" }, { t: "band", key: "P" });
    same({ t: "part", key: "P" }, { t: "new" });
  });
});

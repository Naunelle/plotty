import { expect, test } from "vite-plus/test";
import {
  HILITE_PALETTE,
  PASTEL_PALETTE,
  STRIP_NAMES,
  TEXT_COLOURS,
  WIDE_PALETTE,
  hslHex,
} from "./palettes.ts";

test("hslHex takes percentages", () => {
  expect(hslHex(120, 100, 50)).toBe("#00FF00");
});

test("each palette has twelve columns, the last one grey", () => {
  for (const palette of [PASTEL_PALETTE, HILITE_PALETTE, WIDE_PALETTE])
    for (const row of palette) {
      expect(row).toHaveLength(12);
      expect(row[11]).toMatch(/^#(..)\1\1$/);
    }
});

test("the quick colours are all text colours", () => {
  const names = TEXT_COLOURS.map(([name]) => name);
  expect(STRIP_NAMES.filter((name) => !names.includes(name))).toEqual([]);
});

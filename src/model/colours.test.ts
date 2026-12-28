import { expect, test } from "vite-plus/test";
import { hslToHex, darkenHex, hashColorIndex, normColour } from "./colours.ts";

test("hashColorIndex is stable and never negative", () => {
  expect(hashColorIndex("")).toBe(0);
  expect(hashColorIndex("ab")).toBe(97 * 31 + 98);
  expect(hashColorIndex("a long thread name that overflows")).toBeGreaterThanOrEqual(0);
});

test("darkenHex darkens each channel by the given share", () => {
  expect(darkenHex("#ffffff", 0)).toBe("#ffffff");
  expect(darkenHex("#c86432", 0.5)).toBe("#643219");
  expect(darkenHex("0a0a0a", 1)).toBe("#000000");
});

test("normColour gives six-digit hex, or null for anything else", () => {
  expect(normColour(" #ABC ")).toBe("#aabbcc");
  expect(normColour("#A1B2C3")).toBe("#a1b2c3");
  expect(normColour("rgb(1, 20, 300)")).toBe("#0114ff");
  expect(normColour("rgba(255,0,0,0.5)")).toBe("#ff0000");
  for (const bad of ["red", "#abcd", "", null, undefined]) expect(normColour(bad)).toBeNull();
});

test("hslToHex", () => {
  expect(hslToHex(0, 0, 1)).toBe("#ffffff");
  expect(hslToHex(120, 1, 0.5)).toBe("#00ff00");
  expect(hslToHex(210, 0.5, 0.4)).toBe("#336699");
});

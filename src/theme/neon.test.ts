import { expect, test } from "vite-plus/test";
import { lookFor } from "./looks.ts";
import { neonColour } from "./neon.ts";

const lightness = (hex: string) => {
  const channels = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return (Math.max(...channels) + Math.min(...channels)) / 510;
};

test("pale colours turn dark and dark ones turn light", () => {
  expect(lightness(neonColour("#f6c9c9"))).toBeLessThan(0.2);
  expect(lightness(neonColour("#6d2323"))).toBeGreaterThan(0.7);
});

test("strong colours stay in the middle, and greys turn cyan", () => {
  expect(neonColour("#ff0000")).toBe("#ff0a0a");
  expect(neonColour("#808080")).toBe("#5eb7c9");
});

test("only neon changes the writer's colours", () => {
  expect(lookFor("paper").shown("#6d2323")).toBe("#6d2323");
  expect(lookFor("neon").shown("#6d2323")).toBe(neonColour("#6d2323"));
});

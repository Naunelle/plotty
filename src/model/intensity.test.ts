import { expect, test } from "vite-plus/test";
import { toIntensity } from "./intensity.ts";

test("an intensity goes from 1 to 5 in half steps", () => {
  expect([-9, 1, 1.24, 1.25, 3.7, 4.8, 5.2, 99].map(toIntensity)).toEqual([
    1, 1, 1, 1.5, 3.5, 5, 5, 5,
  ]);
});

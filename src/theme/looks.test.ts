import { expect, test } from "vite-plus/test";
import { LOOKS, lookFor } from "./looks.ts";

test("an unknown look is paper", () => {
  expect(lookFor("neon").label).toBe("Neon");
  expect(lookFor("").label).toBe("Paper");
});

test("only paper shows a chapter's own colour on its tab", () => {
  expect(LOOKS.map((look) => look.chapterTab("#ffffff"))).toEqual([
    { "--own": "#ffffff", "--own-dark": "#cccccc" },
    {},
  ]);
});

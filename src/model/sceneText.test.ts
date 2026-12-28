import { expect, test } from "vite-plus/test";
import { card } from "../testing/stories.ts";
import { draftOf, readScene, refContext, summaryOf } from "./sceneText.ts";

test("readScene reads the scene's text, and its summary when asked", () => {
  const c = card({ draft: "<p>Draft</p>", text: "Summary" });
  expect(readScene(c)).toBe("Draft ");
  expect(readScene(c, [draftOf, summaryOf])).toBe("Draft \nSummary");
});

test("refContext shows the words around the first match", () => {
  const long = "word ".repeat(30);
  const found = refContext(card({ draft: `${long}The   Captain ${long}` }), "the captain");
  expect(found?.hit).toBe("The Captain");
  expect(found?.pre).toBe("…" + long.slice(-70));
  expect(found?.post).toBe((" " + long).slice(0, 70) + "…");
  expect(refContext(card({ draft: "a cap b" }), "cap")).toEqual({
    pre: "a ",
    hit: "cap",
    post: " b",
  });
  expect(refContext(card({ draft: "captain" }), "cap")).toBeNull();
});

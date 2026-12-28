/* The same steps in the prototype and in this app, with the same result. */
import { expect, test, type Page } from "@playwright/test";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { fullStory } from "../src/testing/stories.ts";
import {
  PROTOTYPE,
  chapterTab,
  exported,
  importStory,
  withoutIds,
  withoutVersion,
} from "./helpers.ts";

/** Does the steps in both apps and compares the files they export. */
async function compare(page: Page, steps: (page: Page) => Promise<void>) {
  const results: { name: string; md: string }[] = [];
  for (const url of [PROTOTYPE, ""]) {
    await page.goto(url);
    await steps(page);
    const { name, md } = await exported(page);
    results.push({ name, md: withoutIds(withoutVersion(md)) });
  }
  expect(results[1]).toEqual(results[0]);
  expect(results[1].md.length).toBeGreaterThan(100);
}

async function addChapter(page: Page, name: string) {
  await page.getByTitle("Add chapter").click();
  await page.getByPlaceholder("Chapter title...").fill(name);
  await page.keyboard.press("Enter");
}

test("a new story, untouched", async ({ page }) => {
  await compare(page, async () => {});
});

test("title, chapters and parts", async ({ page }) => {
  await compare(page, async (p) => {
    await p.getByPlaceholder("Untitled plot").fill("A tale: of / two");
    await addChapter(p, "Two");
    await addChapter(p, "Three");
    await chapterTab(p, "Two").click();
    await chapterTab(p, "Three").click({ modifiers: ["Shift"] });
    await p.getByRole("button", { name: "+ Part" }).click();
    await p.getByPlaceholder("Part name...").fill("Ending");
    await p.keyboard.press("Enter");
    await p.getByRole("button", { name: /Clear starter scenes/ }).click();
  });
});

test("undo and redo", async ({ page }) => {
  await compare(page, async (p) => {
    for (const name of ["Two", "Three", "Four"]) {
      await addChapter(p, name);
      // Changes less than 700 ms apart are undone together.
      await p.waitForTimeout(750);
    }
    await p.getByRole("button", { name: /Undo/ }).click();
    await p.getByRole("button", { name: /Undo/ }).click();
    await p.getByRole("button", { name: /Redo/ }).click();
  });
});

test("a full story, opened and changed", async ({ page }) => {
  await compare(page, async (p) => {
    await importStory(p, "full.md", cardsToMarkdown(fullStory));
    await p.getByPlaceholder("Untitled plot").fill("Changed");
  });
});

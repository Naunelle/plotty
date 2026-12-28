import { expect, test, type Page } from "@playwright/test";
import type { StoryState } from "../src/model/types.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory } from "../src/testing/stories.ts";
import { link, tag } from "../src/testing/tagStory.ts";
import { exported, importStory } from "./helpers.ts";

const story: StoryState = {
  ...emptyStory,
  chapters: [{ id: "one", title: "Harbour" }],
  chapterNotes: { one: "A lighthouse" },
  threads: ["Tide", "Storm"],
  tagLib: [tag("tom", "Tom", "Cap", "Tommy"), tag("ann", "Ann", "Cap")],
  cards: [
    card({
      id: "a",
      title: "Tom arrives",
      chapterId: "one",
      act: 1,
      text: "tom is late",
      draft: '<p>Tom <mark data-n="n">met <b>Tom</b></mark> and Tommy.</p>',
      critique: [{ id: "n", text: "Which one?", thread: "", quote: "met Tom" }],
      tags: [link("tom"), { id: "t", type: "Thread", role: "setup", note: "Tide" }],
    }),
    card({ id: "b", title: "Beta", chapterId: "one", act: 1, draft: "<p>Tom and Cap</p>" }),
  ],
};

const panel = (page: Page) => page.getByRole("complementary", { name: "Find & replace" });
const button = (page: Page, name: string | RegExp) =>
  panel(page).getByRole("button", { name, exact: true });
const find = (page: Page, words: string) =>
  panel(page).getByLabel("Find", { exact: true }).fill(words);
const by = (page: Page, words: string) => panel(page).getByLabel("Replace with").fill(words);
const match = (page: Page) => panel(page).getByRole("region", { name: "Match" });
const undo = (page: Page) => page.getByRole("button", { name: "Undo" }).click();

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
  await importStory(page, "story.md", cardsToMarkdown(story));
  await page.getByRole("button", { name: "Find & replace" }).click();
});

test.afterEach(() => expect(errors).toEqual([]));

test("matches are counted for each place, and gone through both ways", async ({ page }) => {
  await expect(panel(page).getByLabel("Find", { exact: true })).toBeFocused();
  await page.keyboard.type("tom");
  await expect(panel(page)).toContainText("Scene titles (1)");
  await expect(panel(page)).toContainText("Scene text (3)");
  await page.keyboard.press("Enter");
  await expect(match(page)).toContainText("Match 1 of 5 · Scene title: Tom arrives");
  await page.keyboard.press("Shift+Enter");
  await expect(match(page)).toContainText("Match 5 of 5 · Scene text: Beta");
  await page.keyboard.press("Enter");
  await expect(match(page)).toContainText("Match 1 of 5");
  await find(page, "nobody");
  await expect(panel(page)).toContainText("No matches");
});

test("case and whole words", async ({ page }) => {
  await find(page, "tom");
  await expect(button(page, "Replace all (5)")).toBeVisible();
  await expect(panel(page).getByLabel("Whole word")).toBeChecked();
  await panel(page).getByLabel("Match case").check();
  await expect(button(page, "Replace all (1)")).toBeVisible();
  await panel(page).getByLabel("Match case").uncheck();
  await panel(page).getByLabel("Whole word").uncheck();
  await expect(button(page, "Replace all (6)")).toBeVisible();
});

test("a place that is unticked is left alone", async ({ page }) => {
  await find(page, "Tom");
  await by(page, "Tim");
  await panel(page).getByLabel("Scene titles").uncheck();
  await button(page, "Replace all (4)").click();
  const { md } = await exported(page);
  expect(md).toContain("Tom arrives");
  expect(md).toContain("Tim and Cap");
});

test("chapter titles and chapter notes are searched too", async ({ page }) => {
  await find(page, "harbour");
  await expect(panel(page)).toContainText("Chapter & part titles (1)");
  await find(page, "lighthouse");
  await button(page, "Find next").click();
  await expect(match(page)).toContainText("Chapter note: Harbour");
  await expect(button(page, "Open scene")).toHaveCount(0);
});

test("Replace finds first, then changes one match at a time, with its formatting", async ({
  page,
}) => {
  await find(page, "Tom");
  await by(page, "Old Tom");
  for (const place of ["Scene titles", "Scene summaries"])
    await panel(page).getByLabel(place).uncheck();
  await button(page, "Replace").click();
  await expect(match(page)).toContainText("Match 1 of 3");
  await button(page, "Replace").click();
  await expect(match(page)).toContainText("Match 2 of 3");
  await button(page, "Replace").click();
  const { md } = await exported(page);
  expect(md).toContain('Old Tom <mark data-n="n">met <b>Old Tom</b></mark> and Tommy.');
  expect(md).toContain("<p>Tom and Cap</p>");
});

test("Replace all says how many, and one Undo reverts them", async ({ page }) => {
  // Changes made within 700 ms are one step for Undo, and the import was one.
  await page.waitForTimeout(800);
  await find(page, "Tom");
  await by(page, "Tim");
  await button(page, "Replace all (5)").click();
  await expect(panel(page)).toContainText("Replaced 5");
  expect((await exported(page)).md).not.toMatch(/\bTom (arrives|and)/);
  await undo(page);
  await expect(button(page, "Replace all (5)")).toBeVisible();
});

test("a thread that gets the name of another becomes one with it", async ({ page }) => {
  await find(page, "Tide");
  await expect(panel(page)).toContainText("the two threads merge");
  await by(page, "Storm");
  await button(page, "Replace all (1)").click();
  await find(page, "Storm");
  await expect(panel(page)).toContainText("Thread names (1)");
  expect((await exported(page)).md).not.toContain("Tide");
});

test("the text that is open changes too", async ({ page }) => {
  await page.getByRole("button", { name: "Text", exact: true }).first().click();
  await find(page, "met");
  await by(page, "saw");
  await button(page, "Replace all (1)").click();
  await expect(page.getByRole("textbox", { name: "Scene text" })).toHaveText(
    "Tom saw Tom and Tommy.",
  );
});

test("the names of a tag are replaced, but not one that is shared", async ({ page }) => {
  await button(page, "By tag").click();
  await panel(page).getByLabel("Tag", { exact: true }).selectOption("Tom");
  await expect(panel(page)).toContainText(
    "Left alone (shared with another tag or a reference): Cap",
  );
  await expect(button(page, "Replace all (4)")).toBeVisible();
  await panel(page).getByLabel("Tommy").uncheck();
  await by(page, "Tim");
  await button(page, "Replace all (3)").click();
  await expect(panel(page)).toContainText("Replaced 3");
  const { md } = await exported(page);
  expect(md).toContain("met <b>Tim</b></mark> and Tommy.");
  expect(md).toContain("Tim and Cap");
  await panel(page).getByLabel("Tommy").uncheck();
  await panel(page).getByLabel("Rename the tag too").check();
  await by(page, "Timothy");
  await button(page, "Replace all").click();
  await expect(panel(page).getByLabel("Tag", { exact: true })).toContainText("Timothy");
});

test("Open scene opens its details", async ({ page }) => {
  await find(page, "Beta");
  await button(page, "Find next").click();
  await button(page, "Open scene").click();
  await expect(
    page.getByRole("region", { name: "Edit scene" }).getByLabel("Scene title"),
  ).toHaveValue("Beta");
});

test("it moves to the bottom with what was typed, keeps its height, and Escape closes it", async ({
  page,
}) => {
  await find(page, "Tom");
  await button(page, "Move to the bottom").click();
  await expect(panel(page).getByLabel("Find", { exact: true })).toHaveValue("Tom");
  const edge = panel(page).getByRole("separator", { name: "Height of the panel" });
  const tall = async () => (await panel(page).boundingBox())?.height ?? 0;
  const before = await tall();
  const box = await edge.boundingBox();
  if (!box) throw new Error("The edge isn't on the page");
  await page.mouse.move(box.x + 50, box.y + 4);
  await page.mouse.down();
  await page.mouse.move(box.x + 50, box.y - 56, { steps: 4 });
  await page.mouse.up();
  expect(await tall()).toBe(before + 60);
  await page.reload();
  await page.getByRole("button", { name: "Find & replace" }).click();
  expect(await tall()).toBe(before + 60);
  const place = await panel(page).boundingBox();
  expect((place?.y ?? 0) + (place?.height ?? 0)).toBe(page.viewportSize()?.height);
  await page.keyboard.press("Escape");
  await expect(panel(page)).toHaveCount(0);
});

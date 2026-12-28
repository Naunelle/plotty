import { expect, test, type Page } from "@playwright/test";
import type { StoryState } from "../src/model/types.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory } from "../src/testing/stories.ts";
import { exported, importStory } from "./helpers.ts";

const story: StoryState = {
  ...emptyStory,
  chapters: ["One", "Two"].map((title) => ({ id: title, title })),
  cards: [
    card({
      id: "a",
      title: "Alpha",
      chapterId: "One",
      act: 1,
      draft: '<p>One <mark data-n="n">two</mark> three</p>',
      critique: [{ id: "n", text: "Why two?", thread: "", quote: "two" }],
    }),
    card({ id: "b", title: "Beta", chapterId: "One", act: 1, draft: "<p>Four five</p>" }),
    card({ id: "c", title: "Gamma", chapterId: "Two", act: 1, draft: "<p>Six</p>" }),
  ],
};

const panel = (page: Page) => page.getByRole("complementary", { name: "Scene text" });
const writing = (page: Page) => panel(page).getByRole("textbox", { name: "Scene text" });
const button = (page: Page, name: string | RegExp) =>
  panel(page).getByRole("button", { name, exact: true });
const tool = (page: Page) =>
  page.getByRole("main").getByRole("button", { name: "Scene text", exact: true });
const tab = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).first().click();
const scene = (page: Page, id: string) =>
  page.getByRole("main").locator(`[data-scene="${id}"]`).first();
const mark = (page: Page) => panel(page).locator('[data-passage="n"]');

async function box(page: Page, where = panel(page)) {
  const found = await where.boundingBox();
  if (!found) throw new Error("It isn't on the page");
  return found;
}

async function dragEdge(page: Page, name: string, dx: number, dy: number) {
  const { x, y, width, height } = await box(page, panel(page).getByRole("separator", { name }));
  const at = { x: x + width / 2, y: y + height / 2 };
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x + dx, at.y + dy, { steps: 4 });
  await page.mouse.up();
}

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
  await importStory(page, "story.md", cardsToMarkdown(story));
  await tab(page, "Scenes");
  await tool(page).click();
});

test.afterEach(() => expect(errors).toEqual([]));

test("the text of the scene that is clicked can be written beside the view", async ({ page }) => {
  await expect(panel(page)).toContainText("Click a scene to write or read its text here.");
  await scene(page, "b").click();
  await expect(writing(page)).toHaveText("Four five");
  await expect(writing(page)).not.toBeFocused();
  await writing(page).click();
  await page.keyboard.press("End");
  await page.keyboard.type(" and more");
  await scene(page, "c").click();
  await expect(writing(page)).toHaveText("Six");
  expect((await exported(page)).md).toContain("Four five and more");
});

test("it isn't offered in Text or Ideas", async ({ page }) => {
  for (const view of ["Text", "Ideas"]) {
    await tab(page, view);
    await expect(tool(page)).toHaveCount(0);
    await expect(panel(page)).toHaveCount(0);
  }
  await tab(page, "Scenes");
  await expect(panel(page)).toBeVisible();
});

test("several selected scenes are shown in story order, and Delete only deletes text", async ({
  page,
}) => {
  // The rest of a card is its title, which a click edits.
  const position = { x: 4, y: 4 };
  await scene(page, "c").click({ position });
  await scene(page, "a").click({ position, modifiers: ["ControlOrMeta"] });
  await expect(panel(page)).toContainText("2 scenes selected");
  await expect(panel(page)).toContainText("4 words");
  const parts = panel(page).getByRole("article");
  await expect(parts).toHaveCount(2);
  await expect(parts.first()).toHaveAccessibleName("Alpha");
  await panel(page).getByRole("textbox", { name: "Text of Gamma" }).click();
  await page.keyboard.press("Home");
  await page.keyboard.press("Delete");
  await expect(panel(page).getByRole("textbox", { name: "Text of Gamma" })).toHaveText("ix");
  await expect(scene(page, "a")).toBeVisible();
  await expect(scene(page, "c")).toBeVisible();
});

test("notes and stamps can be added", async ({ page }) => {
  await scene(page, "b").click();
  await writing(page)
    .getByText("Four")
    .dblclick({ position: { x: 5, y: 8 } });
  await button(page, "+ Add note").click();
  await panel(page).getByRole("button", { name: "Note", exact: true }).click();
  await expect(panel(page).locator("[data-note]")).toHaveCount(1);
  await expect(panel(page).locator("[data-passage]")).toHaveText("Four");
  await button(page, "+ Stamp").click();
  await button(page, "Star stamp").click();
  await expect(scene(page, "b")).toContainText("★");
});

test("it moves below the view, which makes room for it, and a locked view keeps its own", async ({
  page,
}) => {
  await scene(page, "b").click();
  const main = page.getByRole("main");
  const beside = await box(page, main);
  expect(beside.x + beside.width).toBeLessThanOrEqual((await box(page)).x + 1);
  await button(page, "Move to the bottom").click();
  await expect(writing(page)).toHaveText("Four five");
  const { width, height } = page.viewportSize() ?? { width: 0, height: 0 };
  const below = await box(page);
  expect([below.width, below.y + below.height]).toEqual([width, height]);
  expect((await box(page, main)).width).toBe(width);
  await button(page, "Lock").click();
  await tab(page, "Book");
  await button(page, "Move to the right").click();
  await tab(page, "Scenes");
  await expect(button(page, "Move to the right")).toBeVisible();
  await button(page, "Lock").click();
  await expect(button(page, "Move to the bottom")).toBeVisible();
});

test("its edge resizes it and slides it out, and its size is remembered", async ({ page }) => {
  await scene(page, "b").click();
  const start = (await box(page)).width;
  await dragEdge(page, "Width of the panel", 60, 0);
  expect((await box(page)).width).toBe(start - 60);
  await page.reload();
  await importStory(page, "story.md", cardsToMarkdown(story));
  await tab(page, "Scenes");
  await expect(panel(page)).toBeVisible();
  expect((await box(page)).width).toBe(start - 60);
  await scene(page, "b").click();
  await dragEdge(page, "Width of the panel", 400, 0);
  expect((await box(page)).width).toBeLessThan(150);
  // What is slid out keeps its width instead of being squeezed.
  expect(
    (await box(page, panel(page).getByRole("region", { name: "Text" }))).width,
  ).toBeGreaterThan(300);
  await dragEdge(page, "Width of the panel", 400, 0);
  await tool(page).click();
  await tool(page).click();
  expect((await box(page)).width).toBe(start);
});

test("only the text shows after Cmd+Shift+Return, until Escape or a click outside", async ({
  page,
}) => {
  await scene(page, "b").click();
  await writing(page).click();
  const beside = await box(page);
  const back = page.getByRole("button", { name: "Back to the view" });
  await page.keyboard.press("ControlOrMeta+Shift+Enter");
  await expect(back).toBeVisible();
  await expect(writing(page)).toBeFocused();
  await expect(writing(page)).toHaveText("Four five");
  await page.keyboard.press("Escape");
  await expect(back).toHaveCount(0);
  expect(await box(page)).toEqual(beside);
  await button(page, "Focus").click();
  await back.click({ position: { x: 5, y: 5 } });
  await expect(back).toHaveCount(0);
});

test("it shares the window with Find & replace, on either side", async ({ page }) => {
  await scene(page, "b").click();
  await page.getByRole("button", { name: "Find & replace", exact: true }).click();
  const find = page.getByRole("complementary", { name: "Find & replace" });
  const apart = async () => {
    const [one, two] = [await box(page), await box(page, find)];
    return one.x + one.width <= two.x + 1 || one.y + one.height <= two.y + 1;
  };
  expect(await apart()).toBe(true);
  await button(page, "Move to the bottom").click();
  await find.getByRole("button", { name: "Move to the bottom" }).click();
  expect(await apart()).toBe(true);
  await button(page, "Move to the right").click();
  expect(await apart()).toBe(true);
});

test("a narrow window has it below the view", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await expect(button(page, "Move to the right")).toBeDisabled();
  expect((await box(page)).width).toBe(390);
});

test("a note in All notes opens beside the view, or in Text from Ideas", async ({ page }) => {
  await tool(page).click();
  await tab(page, "Two");
  const openNote = async () => {
    await page.getByRole("button", { name: "All notes", exact: true }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: /Why two/ })
      .click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
  };
  await openNote();
  await expect(mark(page)).toHaveAttribute("data-selected", "true");
  await expect(scene(page, "a")).toBeVisible();
  await tab(page, "Ideas");
  await openNote();
  await expect(page.getByRole("region", { name: "Text", exact: true }).first()).toBeVisible();
  await expect(page.locator('[data-passage="n"]')).toHaveAttribute("data-selected", "true");
});

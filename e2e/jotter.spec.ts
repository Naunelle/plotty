import { expect, test, type Page } from "@playwright/test";
import type { StoryState } from "../src/model/types.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory } from "../src/testing/stories.ts";
import { exported, importStory } from "./helpers.ts";

const story: StoryState = {
  ...emptyStory,
  title: "The book",
  chapters: ["One", "Two", "Three"].map((title) => ({ id: title, title })),
  parts: [{ id: "p", name: "First part", chapterIds: ["One", "Two"] }],
  chapterNotes: { One: "about chapter one" },
  cards: [
    card({ id: "a", title: "Alpha", chapterId: "One", act: 1, notes: "about alpha" }),
    card({ id: "b", title: "Beta", chapterId: "Two", act: 1 }),
  ],
};

const pad = (page: Page) => page.getByRole("region", { name: "Jotter", exact: true });
const field = (page: Page) => pad(page).getByRole("textbox", { name: "Jotter notes" });
const name = (page: Page) => pad(page).getByRole("heading");
const tab = (page: Page, level: string) =>
  pad(page).getByRole("button", { name: level, exact: true });
const tool = (page: Page, label: string) =>
  page.getByRole("main").getByRole("button", { name: label, exact: true });
const scene = (page: Page, id: string) => page.locator(`[data-scene="${id}"]`).first();
const chapterTab = (page: Page, title: string) =>
  page.getByRole("button", { name: title, exact: true }).first();

async function box(page: Page, region = "Jotter") {
  const found = await page.getByRole("region", { name: region, exact: true }).boundingBox();
  if (!found) throw new Error(`${region} isn't on the page`);
  return found;
}

async function drag(page: Page, from: { x: number; y: number }, dx: number, dy: number) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + dx, from.y + dy, { steps: 4 });
  await page.mouse.up();
}

/** Drags the Jotter by its name. */
async function move(page: Page, dx: number, dy: number) {
  const at = await name(page).boundingBox();
  if (!at) throw new Error("The Jotter has no name");
  await drag(page, { x: at.x + at.width / 2, y: at.y + at.height / 2 }, dx, dy);
}

async function openStory(page: Page, md: string) {
  await importStory(page, "story.md", md);
  await page.getByRole("button", { name: "Scenes", exact: true }).first().click();
}

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
  await openStory(page, cardsToMarkdown(story));
  await tool(page, "Jotter").click();
});

test.afterEach(() => expect(errors).toEqual([]));

test("it follows the scene that is clicked", async ({ page }) => {
  await move(page, 700, 0);
  await scene(page, "a").click();
  await expect(tab(page, "Scene")).toHaveAttribute("aria-pressed", "true");
  await expect(name(page)).toHaveText("Alpha");
  await expect(field(page)).toHaveText("about alpha");
  await scene(page, "b").click();
  await expect(name(page)).toHaveText("Beta");
  await expect(field(page)).toHaveText("");
});

test("without a scene it opens on the chapter, the part or the book that is chosen", async ({
  page,
}) => {
  await expect(name(page)).toHaveText("The book");
  await expect(tab(page, "Book")).toHaveAttribute("aria-pressed", "true");
  await chapterTab(page, "One").click();
  await expect(name(page)).toHaveText("One");
  await expect(field(page)).toHaveText("about chapter one");
  await page.getByRole("button", { name: /^First part/ }).click();
  await expect(name(page)).toHaveText("First part");
  await expect(tab(page, "Part")).toHaveAttribute("aria-pressed", "true");
});

test("another level stays until another scene is picked, and one that doesn't apply says why", async ({
  page,
}) => {
  await move(page, 700, 0);
  await expect(tab(page, "Scene")).toBeDisabled();
  await expect(tab(page, "Scene")).toHaveAttribute("title", "Click a scene first");
  await expect(tab(page, "Part")).toBeDisabled();
  await scene(page, "a").click();
  await tab(page, "Chapter").click();
  await expect(name(page)).toHaveText("One");
  await field(page).click();
  await page.keyboard.type("x");
  await expect(name(page)).toHaveText("One");
  await scene(page, "b").click();
  await expect(name(page)).toHaveText("Beta");
});

test("what is written on all four levels is in the file, and comes back", async ({ page }) => {
  await move(page, 700, 0);
  const write = async (text: string) => {
    await field(page).click();
    await page.keyboard.press("End");
    await page.keyboard.type(text);
  };
  await write("on the book");
  await chapterTab(page, "Three").click();
  await write("on three");
  await page.getByRole("button", { name: /^First part/ }).click();
  await write("on the part");
  await scene(page, "b").click();
  await write("on beta");
  const { md } = await exported(page);
  await page.reload();
  await openStory(page, md);
  await expect(field(page)).toHaveText("on the book");
  await chapterTab(page, "Three").click();
  await expect(field(page)).toHaveText("on three");
  await page.getByRole("button", { name: /^First part/ }).click();
  await expect(field(page)).toHaveText("on the part");
  await scene(page, "b").click();
  await expect(field(page)).toHaveText("on beta");
});

test("it moves, resizes within its limits, and is found where it was left", async ({ page }) => {
  const start = await box(page);
  await move(page, 200, -40);
  expect(await box(page)).toEqual({ ...start, x: start.x + 200, y: start.y - 40 });
  const corner = async () => {
    const { x, y, width, height } = await box(page);
    return { x: x + width - 12, y: y + height - 18 };
  };
  await drag(page, await corner(), 60, 20);
  const larger = await box(page);
  expect([larger.width, larger.height]).toEqual([start.width + 60, start.height + 20]);
  await page.reload();
  expect(await box(page)).toEqual(larger);
  await drag(page, await corner(), -900, -900);
  const smallest = await box(page);
  expect([smallest.width, smallest.height]).toEqual([240, 180]);
  await drag(page, await corner(), 1000, 0);
  expect((await box(page)).width).toBe(720);
});

test("collapsed, only its title strip shows", async ({ page }) => {
  await pad(page).getByRole("button", { name: "Collapse the Jotter" }).click();
  await expect(field(page)).toHaveCount(0);
  expect((await box(page)).height).toBeLessThan(80);
  await page.reload();
  await expect(name(page)).toBeVisible();
  await expect(field(page)).toHaveCount(0);
  await pad(page).getByRole("button", { name: "Expand the Jotter" }).click();
  await expect(field(page)).toBeVisible();
});

test("a window comes to the front when it opens or is clicked", async ({ page }) => {
  await move(page, 700, 0);
  await scene(page, "a").click();
  await tool(page, "Edit scene").click();
  /** The window at a point that both windows cover. */
  const front = async () => {
    const [one, two] = [await box(page), await box(page, "Edit scene")];
    const at = { x: Math.max(one.x, two.x) + 60, y: Math.max(one.y, two.y) + 60 };
    return page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.closest("section")?.getAttribute("aria-label"),
      at,
    );
  };
  await move(page, -400, 0);
  expect(await front()).toBe("Jotter");
  const edit = await box(page, "Edit scene");
  await page.mouse.click(edit.x + 60, edit.y + 30);
  expect(await front()).toBe("Edit scene");
  await tool(page, "Jotter").click();
  await tool(page, "Jotter").click();
  expect(await front()).toBe("Jotter");
});

test("Bring back shows all of a window that was dragged almost off the screen", async ({
  page,
}) => {
  await move(page, -280, 500);
  const { x, y } = await box(page);
  const size = page.viewportSize() ?? { width: 0, height: 0 };
  expect(x).toBeLessThan(0);
  expect(y).toBeGreaterThan(size.height - 100);
  await tool(page, "Bring back").click();
  const back = await box(page);
  expect(back.x).toBeGreaterThanOrEqual(0);
  expect(back.y + back.height).toBeLessThanOrEqual(size.height);
});

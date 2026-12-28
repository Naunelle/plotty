import { expect, test, type Page } from "@playwright/test";
import { VIEWS } from "../src/storage/preferences.ts";
import { fullStory } from "../src/testing/stories.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { chapterTab, exported, importStory } from "./helpers.ts";

const undo = (page: Page) => page.getByRole("button", { name: "Undo" });
const redo = (page: Page) => page.getByRole("button", { name: "Redo" });
const title = (page: Page) => page.getByLabel("Plot title");
const status = (page: Page) => page.getByRole("status");

async function addChapter(page: Page, name: string) {
  await page.getByRole("button", { name: "Add chapter" }).click();
  await page.getByLabel("New chapter title").fill(name);
  await page.keyboard.press("Enter");
}

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
  expect(errors).toEqual([]);
});

test("a view that hasn't moved yet says so plainly", async ({ page }) => {
  for (const view of ["Ideas", "Threads", "Staves", "Count", "Tags"]) {
    await page.getByRole("button", { name: view, exact: true }).click();
    await expect(page.getByRole("heading", { name: `${view} isn’t here yet` })).toBeVisible();
  }
});

test("the title can be changed, undone and redone, and names the page", async ({ page }) => {
  await title(page).fill("Tide");
  await expect(page).toHaveTitle("Tide — Story Shape");
  await expect(status(page)).toContainText("Not exported");
  await undo(page).click();
  await expect(title(page)).toHaveValue("");
  await redo(page).click();
  await expect(title(page)).toHaveValue("Tide");
  await page.getByRole("button", { name: "Count", exact: true }).focus();
  await page.keyboard.press("ControlOrMeta+z");
  await expect(title(page)).toHaveValue("");
  await page.keyboard.press("ControlOrMeta+Shift+z");
  await expect(title(page)).toHaveValue("Tide");
});

test("a story survives being exported and imported, whatever it uses", async ({ page }) => {
  await importStory(page, "full.md", cardsToMarkdown(fullStory));
  await expect(title(page)).toHaveValue("Zoë’s Reise 🌊");
  await expect(status(page)).toContainText("✓ Exported");
  await title(page).fill("Again");
  const first = await exported(page);
  expect(first.name).toBe("Again.md");
  await importStory(page, first.name, first.md);
  await page.getByRole("button", { name: /^Export/ }).click();
  await expect(page.getByRole("dialog")).toContainText("identical to Again.md");
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: "Export anyway" }).click(),
  ]);
  expect(download.suggestedFilename()).toBe("Again.md");
});

test("a file with the old act structure is refused", async ({ page }) => {
  await importStory(page, "old.md", "### Scene\n- id: c1\n- act: 2\n");
  await expect(page.getByRole("dialog")).toContainText("older version");
  await page.getByRole("button", { name: "OK", exact: true }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("work is autosaved, and offered again after a reload", async ({ page }) => {
  await title(page).fill("Kept");
  await expect(status(page)).toContainText(/autosaved \d\d:\d\d/);
  await page.getByRole("button", { name: "Got it" }).click();
  await page.reload();
  await expect(page.getByText("Autosaved work found in this browser:")).toBeVisible();
  await page.getByRole("button", { name: "Restore" }).click();
  await expect(title(page)).toHaveValue("Kept");
  await expect(page.getByText("Autosaved work found in this browser:")).toBeHidden();
});

test("a change made just before leaving is kept", async ({ page }) => {
  await title(page).fill("Just in time");
  await page.reload();
  await expect(page.getByText("Just in time")).toBeVisible();
});

test("autosave can be turned off and its copies deleted", async ({ page }) => {
  await title(page).fill("Gone");
  await expect(status(page)).toContainText(/autosaved/);
  await page.getByRole("button", { name: "Autosave", exact: true }).click();
  await page.getByRole("radio", { name: /^Off/ }).check();
  await expect(status(page)).toContainText("autosave off");
  await page.getByRole("button", { name: "Delete autosaved copies" }).click();
  await page.getByRole("button", { name: "Click again to delete" }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("radio", { name: /^Off/ })).toBeHidden();
  expect(await page.evaluate(() => Object.keys(localStorage))).not.toContain(
    "storyshape:auto:Gone",
  );
});

test("chapters can be added, chosen, renamed, moved and deleted", async ({ page }) => {
  await addChapter(page, "Two");
  await addChapter(page, "Three");
  await chapterTab(page, "Chapter 1").click();
  await chapterTab(page, "Three").click({ modifiers: ["Shift"] });
  await expect(chapterTab(page, "Two")).toHaveAttribute("aria-pressed", "true");
  await chapterTab(page, "Two").click({ modifiers: ["ControlOrMeta"] });
  await expect(chapterTab(page, "Two")).toHaveAttribute("aria-pressed", "false");
  await expect(chapterTab(page, "Three")).toHaveAttribute("aria-pressed", "true");

  await chapterTab(page, "Two").dblclick();
  await page.getByLabel("Chapter title").fill("Middle");
  await page.keyboard.press("Enter");
  await chapterTab(page, "Three").dragTo(chapterTab(page, "Chapter 1"), {
    targetPosition: { x: 5, y: 5 },
  });
  const names = page
    .getByRole("navigation", { name: "Chapters" })
    .getByTitle(/^Click to show this/);
  await expect(names).toHaveText(["Three", "Chapter 1", "Middle"]);

  await page.getByRole("button", { name: "Delete Middle" }).click({ force: true });
  const confirm = page.getByRole("button", { name: "Delete chapter", exact: true });
  await expect(page.getByRole("dialog")).toContainText("7 scenes");
  await expect(confirm).toBeDisabled();
  await page.getByLabel(/Type the chapter name/).fill("middle");
  // Changes less than 700 ms apart are undone together.
  await page.waitForTimeout(750);
  await confirm.click();
  await expect(names).toHaveText(["Three", "Chapter 1"]);
  await undo(page).click();
  await expect(names).toHaveText(["Three", "Chapter 1", "Middle"]);
});

test("Escape leaves a chapter's name as it was", async ({ page }) => {
  await chapterTab(page, "Chapter 1").dblclick();
  await page.getByLabel("Chapter title").fill("Oops");
  await page.keyboard.press("Escape");
  await expect(chapterTab(page, "Chapter 1")).toBeVisible();
  await expect(undo(page)).toBeDisabled();
});

test("a part is made from the chosen chapters, and brings them back into view", async ({
  page,
}) => {
  const add = page.getByRole("button", { name: "+ Part" });
  await expect(add).toBeDisabled();
  await addChapter(page, "Two");
  await chapterTab(page, "Two").click();
  await add.click();
  await page.getByLabel("New part name").fill("End");
  await page.keyboard.press("Enter");
  await expect(add).toBeDisabled();
  await chapterTab(page, "All").click();
  await page.getByRole("button", { name: "End", exact: true }).click();
  await expect(chapterTab(page, "Two")).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Remove End" }).click({ force: true });
  await expect(page.getByRole("button", { name: "End", exact: true })).toBeHidden();
});

test("starting over can leave out the starter scenes", async ({ page }) => {
  await expect(page.getByRole("button", { name: "Clear starter scenes (7)" })).toBeVisible();
  await title(page).fill("Old");
  await page.getByRole("button", { name: "Start Over" }).click();
  await page.getByRole("radio", { name: /blank project/ }).check();
  await page.getByRole("dialog").getByRole("button", { name: "Start Over" }).click();
  await expect(title(page)).toHaveValue("");
  await expect(page.getByRole("button", { name: /Clear starter scenes/ })).toBeHidden();
});

test("on a small screen no view makes the page scroll sideways", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await importStory(page, "full.md", cardsToMarkdown(fullStory));
  for (const view of VIEWS) {
    await page.getByRole("button", { name: view, exact: true }).click();
    const width = await page.evaluate(() => document.documentElement.scrollWidth);
    expect(width, view).toBe(390);
  }
});

test("the look and the width are remembered", async ({ page }) => {
  await page.getByRole("button", { name: "Neon" }).click();
  await page.getByRole("button", { name: /Full width/ }).click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-look", "neon");
  await expect(page.getByRole("button", { name: "Neon" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("button", { name: /Full width/ })).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});

for (const width of [1280, 360]) {
  test(`the version is in the bottom right corner, ${width} pixels wide`, async ({ page }) => {
    await page.setViewportSize({ width, height: 700 });
    const label = page.getByText(/^\d+\.\d+\.\d+(-dev)?$/);
    await expect(label).toBeVisible();
    const box = await label.boundingBox();
    expect(width - (box!.x + box!.width)).toBeLessThan(10);
    expect(700 - (box!.y + box!.height)).toBeLessThan(10);
    await expect(label).toHaveCSS("pointer-events", "none");
  });
}

import { expect, test, type Page } from "@playwright/test";
import { freshDefaultCards } from "../src/model/cards.ts";
import type { StoryState } from "../src/model/types.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory } from "../src/testing/stories.ts";
import { exported, importStory } from "./helpers.ts";

const MANUSCRIPT = "# Alpha\nNew *alpha* text\n\n# The Betta scene\nbeta\n\n# Quite other\nmore";

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
});

test.afterEach(() => expect(errors).toEqual([]));

const dialog = (page: Page) => page.getByRole("dialog", { name: "Import from Scrivener" });
const press = (page: Page, name: string) =>
  dialog(page).getByRole("button", { name, exact: true }).click();
const rows = (page: Page) => dialog(page).getByRole("listitem");

async function startFromScrivener(page: Page) {
  await page.getByRole("button", { name: "Start Over" }).click();
  await page.getByLabel("Scenes imported from Scrivener").check();
  await page
    .getByRole("dialog", { name: "Start Over" })
    .getByRole("button", { name: "Start Over" })
    .click();
}

const file = (name: string, text: string) => ({
  name,
  mimeType: "text/plain",
  buffer: Buffer.from(text),
});
const choose = (page: Page, ...files: ReturnType<typeof file>[]) =>
  dialog(page).getByLabel("Manuscript files").setInputFiles(files);

test("a new story starts empty, and gets its scenes from the manuscript", async ({ page }) => {
  await startFromScrivener(page);
  await expect(page.locator("[data-scene]")).toHaveCount(0);
  await choose(page, file("book.md", MANUSCRIPT));
  await expect(dialog(page)).toContainText("3 sections found: 0 matched, 0 to check, 3 new.");
  await expect(dialog(page)).toContainText("in the last chapter");
  await rows(page).nth(1).getByRole("combobox").selectOption("Skip");
  await expect(rows(page).nth(1)).toContainText("Skipped");
  await dialog(page).getByLabel("2 new scenes:").selectOption("Leave them unplaced");
  await press(page, "Import 2 sections");
  await expect(dialog(page)).toHaveCount(0);
  const { md } = await exported(page);
  expect(md).toContain("New <i>alpha</i> text");
  expect(md).toContain("Quite other");
  expect(md).not.toContain("Betta");
  await page.getByRole("button", { name: "Undo" }).click();
  expect((await exported(page)).md).not.toContain("Quite other");
});

test("several files come in the order of their numbers, and can be chosen again", async ({
  page,
}) => {
  await startFromScrivener(page);
  await choose(page, file("10 End.txt", "z"), file("2 Start.txt", "a"));
  await expect(rows(page)).toHaveCount(2);
  await expect(rows(page).first()).toContainText("2 Start");
  await press(page, "Choose a different file");
  await dialog(page)
    .getByLabel(/paste the compiled text/)
    .fill("no heading");
  await press(page, "Read pasted text");
  await expect(dialog(page).getByRole("alert")).toContainText("No scenes found.");
  await dialog(page)
    .getByLabel(/paste the compiled text/)
    .fill(MANUSCRIPT);
  await press(page, "Read pasted text");
  await expect(rows(page)).toHaveCount(3);
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  expect((await exported(page)).md).not.toContain("Alpha");
});

test.describe("into a story with scenes", () => {
  const story: StoryState = {
    ...emptyStory,
    chapters: ["First", "Last"].map((title) => ({ id: title, title })),
    cards: [
      card({ id: "a", title: "alpha", chapterId: "First", act: 1, draft: "<p>Old</p>" }),
      ...freshDefaultCards("First").slice(0, 2),
    ],
  };
  /** The titles in the list, from the buttons that select a scene. */
  const titles = (page: Page) =>
    page
      .locator("[data-scene]")
      .getByRole("button", { name: /^Select / })
      .evaluateAll((all) => all.map((el) => el.getAttribute("aria-label")?.replace("Select ", "")));

  test.beforeEach(async ({ page }) => {
    await importStory(page, "story.md", cardsToMarkdown(story));
    await page.getByRole("button", { name: "Text", exact: true }).first().click();
    await page.getByRole("button", { name: "Import from Scrivener" }).click();
    await choose(page, file("book.md", MANUSCRIPT));
    await expect(dialog(page)).toContainText("in the last chapter, “Last”.");
  });

  test("scenes keep their titles, new ones are placed, and untouched starters go", async ({
    page,
  }) => {
    await expect(dialog(page)).toContainText("1 scene already has text");
    await press(page, "Import 3 sections");
    expect(await titles(page)).toEqual(["alpha", "The Betta scene", "Quite other"]);
    await expect(page.getByText("unplaced", { exact: true })).toHaveCount(0);
  });

  test("the titles option renames matched scenes, and starters can stay", async ({ page }) => {
    // The import of the story is a step of its own for Undo.
    await page.waitForTimeout(750);
    const before = ["alpha", ...story.cards.slice(1).map((c) => c.title)];
    await dialog(page).getByLabel("Rename matched scenes to the Scrivener titles").check();
    await dialog(page)
      .getByLabel(/Remove 2 untouched starter scenes/)
      .uncheck();
    await press(page, "Import 3 sections");
    expect(await titles(page)).toEqual([
      "Alpha",
      ...before.slice(1),
      "The Betta scene",
      "Quite other",
    ]);
    await page.getByRole("button", { name: "Undo" }).click();
    expect(await titles(page)).toEqual(before);
    await expect(page.getByRole("textbox", { name: "Scene text" })).toHaveText("Old");
  });
});

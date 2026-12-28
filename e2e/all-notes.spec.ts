import { expect, test, type Page } from "@playwright/test";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory } from "../src/testing/stories.ts";
import { link, tag } from "../src/testing/tagStory.ts";
import { importStory } from "./helpers.ts";

const note = (id: string, text: string, thread = "", quote = "") => ({ id, text, thread, quote });

const story = {
  ...emptyStory,
  chapters: [
    { id: "one", title: "One" },
    { id: "two", title: "Two" },
  ],
  threads: ["Tide"],
  tagLib: [tag("sea", "Sea"), tag("tom", "Tom")],
  cards: [
    card({
      id: "a",
      title: "Alpha",
      chapterId: "one",
      act: 1,
      draft: '<p>The <mark data-n="n1">old boat</mark> sank.</p>',
      critique: [note("n1", "Too soon?", "", "old boat"), note("n2", "High water", "Tide")],
      tags: [link("tom", { comment: "Is he here?" })],
    }),
    card({ id: "b", title: "Beta", chapterId: "two", act: 1, tags: [link("sea")] }),
    card({ id: "c", title: "Gamma", chapterId: "two" }),
  ],
};

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
});

test.afterEach(() => expect(errors).toEqual([]));

const dialog = (page: Page) => page.getByRole("dialog", { name: "All notes" });
const notes = (page: Page) => dialog(page).getByRole("listitem");
const open = (page: Page) => page.getByRole("button", { name: "All notes", exact: true }).click();

async function openWithStory(page: Page) {
  await importStory(page, "story.md", cardsToMarkdown(story));
  await open(page);
}

test("every note is listed, and the list closes in three ways", async ({ page }) => {
  await openWithStory(page);
  await expect(dialog(page)).toContainText("4 notes in 2 scenes");
  await expect(notes(page)).toHaveCount(4);
  await expect(notes(page).first()).toContainText("old boat");
  await expect(dialog(page).getByLabel("Search notes")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await open(page);
  await dialog(page).getByRole("button", { name: "Close" }).click();
  await expect(dialog(page)).toHaveCount(0);
  await open(page);
  await page.mouse.click(5, 5);
  await expect(dialog(page)).toHaveCount(0);
});

test("a story without notes says how to get one", async ({ page }) => {
  await importStory(page, "empty.md", cardsToMarkdown({ ...story, cards: [card({ id: "x" })] }));
  await open(page);
  await expect(dialog(page)).toContainText("0 notes in 0 scenes");
  await expect(dialog(page)).toContainText("No notes yet. Tag a scene");
});

test("notes are searched, and what matches is marked", async ({ page }) => {
  await openWithStory(page);
  const search = dialog(page).getByLabel("Search notes");
  for (const words of ["soon", "BOAT", "tide", "is he"]) {
    await search.fill(words);
    await expect(notes(page)).toHaveCount(1);
    await expect(notes(page).locator("mark")).toHaveText(new RegExp(words, "i"));
  }
  await search.fill("beta");
  await expect(notes(page)).toHaveCount(1);
  await search.fill("zzz");
  await expect(dialog(page)).toContainText("No notes match.");
});

test("the list is narrowed by kind, chapter and tag, and put in another order", async ({
  page,
}) => {
  await openWithStory(page);
  const press = (name: string) => dialog(page).getByRole("button", { name, exact: true }).click();
  await press("Thread notes");
  await expect(notes(page)).toHaveText(/High water/);
  await press("All");
  await dialog(page).getByLabel("Chapter").selectOption("Two");
  await expect(notes(page)).toHaveText(/Beta/);
  await dialog(page).getByLabel("Chapter").selectOption("All chapters");
  await press("Tom");
  await expect(notes(page)).toHaveText(/Is he here/);
  await press("Tom");
  const order = dialog(page).getByLabel("Order of the list");
  await order.selectOption("By thread");
  await expect(notes(page).first()).toContainText("High water");
  await order.selectOption("By tag");
  await expect(notes(page).first()).toContainText("Tag: Sea");
  await order.selectOption("Story order");
  await expect(notes(page).first()).toContainText("Too soon?");
});

test("keys pressed in the list don't reach the scenes selected behind it", async ({ page }) => {
  await importStory(page, "story.md", cardsToMarkdown(story));
  await page.getByRole("button", { name: "Scenes", exact: true }).click();
  const selected = page.locator('[data-scene][data-selected="true"]');
  await page.getByRole("button", { name: "Select Alpha" }).press("Space");
  await expect(selected).toHaveCount(1);
  await open(page);
  await dialog(page).getByRole("button", { name: "Close" }).focus();
  await page.keyboard.press("Delete");
  await page.keyboard.press("u");
  await page.keyboard.press("Escape");
  await expect(dialog(page)).toHaveCount(0);
  await expect(selected).toHaveCount(1);
  await expect(page.locator('[data-scene="a"]')).toHaveCount(1);
  await expect(page.getByText("✓ Exported")).toBeVisible();
});

import { expect, test, type Locator, type Page } from "@playwright/test";
import type { StoryState } from "../src/model/types.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory, fullStory } from "../src/testing/stories.ts";
import { chapterTab, exported, importStory } from "./helpers.ts";

const story: StoryState = {
  ...emptyStory,
  chapters: ["One", "Two", "Three", "Four"].map((title) => ({ id: title.toLowerCase(), title })),
  chapterColors: { two: "#86a6e4" },
  parts: [{ id: "p", name: "Middle", chapterIds: ["two", "three"] }],
  tagLib: [{ id: "sea", name: "Sea", type: "Place", colour: "", aliases: [], extra: [] }],
  cards: [
    ...Array.from({ length: 26 }, (_, i) =>
      card({ id: `s${i}`, chapterId: "one", act: i < 20 ? 1 : null, words: 100 }),
    ),
    card({
      id: "tagged",
      chapterId: "two",
      act: 1,
      tags: [{ id: "l", type: "TagLink", tagId: "sea" }],
    }),
  ],
};

/** Changes less than 700 ms apart are undone together. */
const apart = (page: Page) => page.waitForTimeout(750);

const button = (within: Page | Locator, name: string | RegExp) =>
  within.getByRole("button", typeof name === "string" ? { name, exact: true } : { name });
const outline = (page: Page) => page.getByRole("main");
const band = (page: Page, name: string) => outline(page).getByRole("region", { name, exact: true });
const chapter = (page: Page, id: string) => page.locator(`[data-chapter="${id}"]`);
const grip = (page: Page, name: string) => button(band(page, name), `Move ${name}`);
const mover = (page: Page, id: string) => button(chapter(page, id), /^Move chapter/);
const newPart = (page: Page) => page.getByText("Drop a chapter here to start a new Part");
const noPart = (page: Page) => page.getByText("Drop a chapter here to leave it without a Part");

/** The bands and their chapters as text, such as "No Part: one | Middle: two three". */
const shape = (page: Page) =>
  outline(page)
    .locator("section")
    .evaluateAll((bands) =>
      bands
        .map((el) => {
          const ids = [...el.querySelectorAll("[data-chapter]")].map((c) =>
            c.getAttribute("data-chapter"),
          );
          return `${el.getAttribute("aria-label")}: ${ids.join(" ")}`;
        })
        .join(" | "),
    );
const expectShape = (page: Page, expected: string) => expect.poll(() => shape(page)).toBe(expected);
const START = "No Part: one | Middle: two three | No Part: four";

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
  await importStory(page, "story.md", cardsToMarkdown(story));
  await button(page, "Book").click();
});

test.afterEach(() => expect(errors).toEqual([]));

test("the outline shows the whole book in bands, and says so when chapters are chosen", async ({
  page,
}) => {
  await expectShape(page, START);
  await expect(band(page, "Middle")).toContainText("Chapters 2–3");
  await expect(band(page, "No Part").first()).toContainText("Chapter 1");
  await expect(page.getByText("This is the whole book.")).toBeHidden();
  await chapterTab(page, "Two").click();
  await expect(page.getByText("This is the whole book.")).toBeVisible();
  await expectShape(page, START);
});

test("a card shows the size of its chapter", async ({ page }) => {
  const one = chapter(page, "one");
  await expect(one.getByRole("heading")).toHaveText("One");
  await expect(one).toContainText("26 scenes · 2,600 words");
  await expect(one.locator("[data-placed]")).toHaveCount(24);
  await expect(one.locator('[data-placed="true"]')).toHaveCount(20);
  await expect(one).toContainText("+2");
  await expect(chapter(page, "two")).toContainText("1 scene");
  await expect(chapter(page, "two")).not.toContainText("words");
  await expect(chapter(page, "three")).toContainText("0 scenes");
});

test("a chapter is dragged onto another, and other views follow", async ({ page }) => {
  await apart(page);
  await chapter(page, "one").dragTo(chapter(page, "three"));
  await expectShape(page, "Middle: two one three | No Part: four");
  await button(page, "Scenes").click();
  await expect(page.locator("[data-column]").first()).toHaveAttribute("data-column", "two");
  await button(page, /Undo/).click();
  await button(page, "Book").click();
  await expectShape(page, START);
  await button(page, /Redo/).click();
  await expectShape(page, "Middle: two one three | No Part: four");
});

test("a chapter dropped on itself stays where it is", async ({ page }) => {
  await chapter(page, "two").dragTo(chapter(page, "two"), { targetPosition: { x: 5, y: 5 } });
  await expectShape(page, START);
  // Any change would be the first since the import, and the page would say so.
  await expect(page.getByText("✓ Exported")).toBeVisible();
});

test("the place where a chapter would land is marked", async ({ page }) => {
  const marked = page.locator('[data-over="true"]');
  await chapter(page, "one").hover();
  await page.mouse.down();
  await chapter(page, "three").hover();
  await chapter(page, "three").hover({ position: { x: 8, y: 8 } });
  await expect(marked).toHaveCount(1);
  await expect(marked).toHaveAttribute("data-chapter", "three");
  await newPart(page).hover();
  await newPart(page).hover({ position: { x: 8, y: 8 } });
  await expect(marked).toHaveText("Drop a chapter here to start a new Part");
  await page.mouse.up();
  await expect(marked).toHaveCount(0);
});

test("chapters join, start and leave parts, and an empty part goes", async ({ page }) => {
  await chapter(page, "four").dragTo(grip(page, "Middle"));
  await expectShape(page, "No Part: one | Middle: two three four");
  await chapter(page, "one").dragTo(newPart(page));
  await expectShape(page, "Middle: two three four | Part 2: one");
  await chapter(page, "one").dragTo(noPart(page));
  await expectShape(page, "Middle: two three four | No Part: one");
});

test("a part is dragged by its grip, with all its chapters", async ({ page }) => {
  await grip(page, "Middle").dragTo(chapter(page, "one"));
  await expectShape(page, "Middle: two three | No Part: one four");
});

test("the keyboard alone moves chapters, and the focus stays on them", async ({ page }) => {
  await mover(page, "one").focus();
  await page.keyboard.press("ControlOrMeta+ArrowRight");
  await expectShape(page, "Middle: one two three | No Part: four");
  await expect(mover(page, "one")).toBeFocused();
  await page.keyboard.press("ControlOrMeta+ArrowDown");
  await expectShape(page, "Middle: two one three | No Part: four");
  await expect(mover(page, "one")).toBeFocused();
  await page.keyboard.press("ControlOrMeta+ArrowLeft");
  await page.keyboard.press("ControlOrMeta+ArrowLeft");
  await expectShape(page, "Middle: one two three | No Part: four");
  await page.keyboard.press("Enter");
  await expect(button(page, "Move later")).toBeFocused();
  await expect(button(page, "Move earlier")).toBeHidden();
  await button(page, "Start a new Part").focus();
  await page.keyboard.press("Enter");
  await expectShape(page, "Middle: two three | No Part: four | Part 2: one");
  await expect(mover(page, "one")).toBeFocused();
  await page.keyboard.press("Enter");
  await button(page, "Move to Middle").focus();
  await page.keyboard.press("Enter");
  await expectShape(page, "Middle: two three one | No Part: four");
  await page.keyboard.press("Enter");
  await button(page, "Leave without a Part").focus();
  await page.keyboard.press("Enter");
  await expectShape(page, "Middle: two three | No Part: four one");
});

test("the keyboard alone moves and renames parts", async ({ page }) => {
  await grip(page, "Middle").focus();
  await page.keyboard.press("ControlOrMeta+ArrowRight");
  await expectShape(page, "No Part: one four | Middle: two three");
  await expect(grip(page, "Middle")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(button(page, "Move earlier")).toBeFocused();
  await page.keyboard.press("Enter");
  await expectShape(page, "Middle: two three | No Part: one four");
  await expect(grip(page, "Middle")).toBeFocused();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Heart");
  await page.keyboard.press("Enter");
  await expectShape(page, "Heart: two three | No Part: one four");
});

test("a part is renamed in place", async ({ page }) => {
  const name = button(band(page, "Middle"), "Middle");
  await name.dblclick();
  await page.keyboard.type("Nothing");
  await page.keyboard.press("Escape");
  await expectShape(page, START);
  await name.dblclick();
  await page.keyboard.type("Heart");
  await page.keyboard.press("Enter");
  await expectShape(page, "No Part: one | Heart: two three | No Part: four");
});

test("a part is removed, and asks first if it has a note", async ({ page }) => {
  await button(band(page, "Middle"), "Remove Middle").click();
  await expectShape(page, "No Part: one two three four");
  await importStory(page, "noted.md", cardsToMarkdown({ ...story, partNotes: { p: "A note" } }));
  await button(band(page, "Middle"), "Remove Middle").click();
  await button(page, "Cancel").click();
  await expectShape(page, START);
  await button(band(page, "Middle"), "Remove Middle").click();
  await button(page, "Remove Part").click();
  await expectShape(page, "No Part: one two three four");
  await expect(chapter(page, "one")).toContainText("26 scenes");
});

test("a chapter is coloured from its card, until a chapter tab is chosen", async ({ page }) => {
  const colours = page.getByRole("region", { name: "Colours", exact: true });
  await button(chapter(page, "three"), /^Colour of chapter 3/).click();
  await expect(colours).toContainText("Recolouring: Three");
  await colours.getByRole("group").getByRole("button").nth(20).click();
  await expect(chapter(page, "three")).toHaveAttribute("data-coloured", "true");
  await expect(chapter(page, "one")).toHaveAttribute("data-coloured", "false");
  await chapterTab(page, "One").click();
  await expect(colours).toContainText("Recolouring: One");
});

test("a tag dims the chapters without it", async ({ page }) => {
  const dimmed = page.locator('[data-chapter][data-dimmed="true"]');
  await expect(dimmed).toHaveCount(0);
  await button(page, /^Sea 1/).click();
  await expect(dimmed).toHaveCount(3);
  await expect(chapter(page, "one")).toHaveCSS("opacity", "0.3");
  await expect(chapter(page, "two")).toHaveCSS("opacity", "1");
});

test("the outline is kept in the file, and nothing else changes", async ({ page }) => {
  await importStory(page, "full.md", cardsToMarkdown(fullStory));
  await expectShape(page, "Part | One: ch1 ch2 | No Part: ch3");
  // Any first change settles the roles of the threads.
  await page.getByLabel("Plot title").fill("Moved");
  const before = (await exported(page)).md;
  await chapter(page, "ch3").dragTo(chapter(page, "ch1"));
  const { md } = await exported(page);
  await page.reload();
  await button(page, "Book").click();
  await importStory(page, "again.md", md);
  await expectShape(page, "Part | One: ch3 ch1 ch2");
  const lines = before.split("\n");
  const added = md.split("\n").filter((line) => !lines.includes(line));
  expect(added).toEqual([expect.stringMatching(/^- p1 .* ch3,ch1,ch2$/)]);
  expect(md.split("\n")).toHaveLength(lines.length);
});

test("drops are undone one at a time, and offered again after a reload", async ({ page }) => {
  await chapter(page, "one").dragTo(chapter(page, "three"));
  await apart(page);
  await chapter(page, "four").dragTo(chapter(page, "two"));
  await expectShape(page, "Middle: four two one three");
  await button(page, /Undo/).click();
  await expectShape(page, "Middle: two one three | No Part: four");
  await page.reload();
  await button(page, /Restore/).click();
  await button(page, "Book").click();
  await expectShape(page, "Middle: two one three | No Part: four");
});

test("help explains the view", async ({ page }) => {
  await expect(page.getByText("The book’s outline.")).toBeHidden();
  await button(page, "? Help").click();
  await expect(page.getByText("The book’s outline.")).toBeVisible();
});

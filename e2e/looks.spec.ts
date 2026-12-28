/* A look changes colours and effects, never the layout. */
import { expect, test, type Page } from "@playwright/test";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { VIEWS } from "../src/storage/preferences.ts";
import { fullStory } from "../src/testing/stories.ts";
import { LOOKS } from "../src/theme/looks.ts";
import { importStory } from "./helpers.ts";

/** The place, size and text style of every visible element. */
const layout = (page: Page) =>
  page.evaluate(() =>
    [...document.body.querySelectorAll("*")].flatMap((el) => {
      const { x, y, width, height } = el.getBoundingClientRect();
      if (!width || !height) return [];
      const css = getComputedStyle(el);
      const name = `${el.tagName.toLowerCase()} "${(el.textContent ?? "").trim().slice(0, 24)}"`;
      const box = [x, y, width, height].map((n) => Math.round(n * 100) / 100).join(" ");
      return [`${name}: ${box}, ${css.fontSize} ${css.fontWeight} ${css.fontFamily}`];
    }),
  );

/** Without the mouse, because on a small screen an open window can cover the button. */
const press = (page: Page, name: string) =>
  page.getByRole("button", { name, exact: true }).dispatchEvent("click");

/** Everything there is to measure: each view as it opens, and what a view shows only on request. */
const SCREENS: { name: string; view: string; steps: (page: Page) => Promise<void> }[] = [
  ...VIEWS.map((view) => ({ name: view, view, steps: async () => {} })),
  {
    name: "Scenes, as cards with every window open,",
    view: "Scenes",
    steps: async (page) => {
      await press(page, "Detail");
      await page.getByLabel("Scene title").first().click();
      await press(page, "Stamps");
      await press(page, "Colours");
      await press(page, "Edit scene");
    },
  },
  {
    name: "Scenes, as a list with a scene selected,",
    view: "Scenes",
    steps: async (page) => {
      await press(page, "Detail");
      await press(page, "List");
      await page.locator("[data-scene]").first().dispatchEvent("click");
    },
  },
  {
    name: "Wheel, with a scene's details kept open,",
    view: "Wheel",
    steps: async (page) => {
      await page.locator("[data-scene]").first().dispatchEvent("click");
      await page.keyboard.press("Space");
    },
  },
  {
    name: "Text, with the import open,",
    view: "Text",
    steps: (page) => press(page, "Import text"),
  },
  {
    name: "Text, with notes of every kind,",
    view: "Text",
    steps: async (page) => {
      await page.getByRole("button", { name: /^Notes/ }).dispatchEvent("click");
      await press(page, "+ Add note");
      await press(page, "Tag note");
    },
  },
  {
    name: "Text, with several scenes and their notes,",
    view: "Text",
    steps: async (page) => {
      const scenes = page.locator("[data-scene]");
      await scenes.nth(2).dispatchEvent("click", { shiftKey: true });
      await page.getByRole("button", { name: /^Notes/ }).dispatchEvent("click");
    },
  },
  {
    name: "Text, with Find & replace,",
    view: "Text",
    steps: async (page) => {
      await press(page, "Find & replace");
      await page.getByLabel("Find", { exact: true }).fill("the");
      await press(page, "Find next");
    },
  },
  {
    name: "Scenes, with a scene's text,",
    view: "Scenes",
    steps: async (page) => {
      await press(page, "Scene text");
      await page.locator("[data-scene]").first().dispatchEvent("click");
    },
  },
  {
    name: "Scenes, with the Jotter,",
    view: "Scenes",
    steps: async (page) => {
      await press(page, "Jotter");
    },
  },
  {
    name: "Book, with a chapter's menu and Colours,",
    view: "Book",
    steps: async (page) => {
      await page.getByRole("button", { name: /^Colour of chapter 1/ }).dispatchEvent("click");
      await page.getByRole("button", { name: /^Move chapter 1/ }).dispatchEvent("click");
    },
  },
  {
    name: "Threads, as a web with a thread's window,",
    view: "Threads",
    steps: async (page) => {
      await press(page, "Web");
      await page
        .getByRole("button", { name: /^Edit thread/ })
        .first()
        .dispatchEvent("click");
    },
  },
  {
    name: "Threads, clearing them,",
    view: "Threads",
    steps: (page) => press(page, "Clear Threads…"),
  },
  {
    name: "Tags, with a scan and the colours,",
    view: "Tags",
    steps: async (page) => {
      await press(page, "Scan text…");
      await press(page, "Colour ▾");
    },
  },
  {
    name: "Tags, with a reference under review,",
    view: "Tags",
    steps: async (page) => {
      await press(page, "By reference");
      await press(page, "Review 1 scene");
    },
  },
  {
    name: "Scenes, with the tags library over it,",
    view: "Scenes",
    steps: (page) => press(page, "Library…"),
  },
  {
    name: "Staves, with a thread muted and a note's details,",
    view: "Staves",
    steps: async (page) => {
      await page.getByRole("button", { name: /^Mute/ }).first().dispatchEvent("click");
      const note = page.getByRole("region", { name: "Staves" }).locator("[data-scene]").first();
      await note.dispatchEvent("click");
      await note.focus();
    },
  },
  {
    name: "Ideas, in a grid with a sketch and Colours open,",
    view: "Ideas",
    steps: async (page) => {
      await press(page, "Grid");
      await page.locator("[data-idea]").first().dispatchEvent("click");
      await press(page, "Colours");
    },
  },
  { name: "All notes", view: "Scenes", steps: (page) => press(page, "All notes") },
];

for (const width of [1280, 390]) {
  for (const { name, view, steps } of SCREENS) {
    test(`${name} has the same layout in every look, ${width} pixels wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("");
      await importStory(page, "full.md", cardsToMarkdown(fullStory));
      await page.getByRole("button", { name: view, exact: true }).click();
      await steps(page);
      await press(page, "? Help");
      await press(page, "Autosave");
      const layouts = [];
      for (const { label } of LOOKS) {
        // Clicking would close the autosave panel, which should be measured too.
        await page.getByRole("button", { name: label, exact: true }).dispatchEvent("click");
        await expect(page.locator("html")).toHaveAttribute("data-look", label.toLowerCase());
        // What is measured on the page, such as the height of its header, is used a frame later.
        await page.evaluate(
          () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))),
        );
        // Nothing is measured while it is still moving to its place, such as a card in Ideas.
        await page.evaluate(() =>
          Promise.allSettled(
            document
              .getAnimations()
              .filter((animation) => animation.effect?.getComputedTiming().endTime !== Infinity)
              .map((animation) => animation.finished),
          ).then(() => undefined),
        );
        layouts.push(await layout(page));
      }
      expect(layouts[0].length).toBeGreaterThan(50);
      for (const other of layouts.slice(1)) expect(other).toEqual(layouts[0]);
    });
  }
}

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

for (const width of [1280, 390]) {
  for (const view of VIEWS) {
    test(`${view} has the same layout in every look, ${width} pixels wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("");
      await importStory(page, "full.md", cardsToMarkdown(fullStory));
      await page.getByRole("button", { name: view, exact: true }).click();
      await page.getByRole("button", { name: "? Help" }).click();
      await page.getByRole("button", { name: "Autosave", exact: true }).click();
      const layouts = [];
      for (const { label } of LOOKS) {
        // Clicking would close the autosave panel, which should be measured too.
        await page.getByRole("button", { name: label, exact: true }).dispatchEvent("click");
        await expect(page.locator("html")).toHaveAttribute("data-look", label.toLowerCase());
        layouts.push(await layout(page));
      }
      expect(layouts[0].length).toBeGreaterThan(50);
      for (const other of layouts.slice(1)) expect(other).toEqual(layouts[0]);
    });
  }
}

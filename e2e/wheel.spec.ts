import { expect, test } from "@playwright/test";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory } from "../src/testing/stories.ts";
import { chapterTab, importStory, exported } from "./helpers.ts";

test("the empty wheel still draws its hub", async ({ page }) => {
  await page.goto("");
  await importStory(page, "empty.md", cardsToMarkdown({ ...emptyStory, cards: [] }));
  await page.getByRole("button", { name: "Wheel", exact: true }).click();
  await expect(page.locator("svg").getByText("You", { exact: true })).toBeVisible();
  await expect(page.locator("[data-scene]")).toHaveCount(0);
});

test("wedges keep story order, colour, stamps, details and track position", async ({ page }) => {
  await page.goto("");
  const story = {
    ...emptyStory,
    chapters: [
      { id: "ch1", title: "One" },
      { id: "ch2", title: "Two" },
    ],
    cards: [
      card({
        id: "a",
        act: 1,
        title: "First",
        text: "A summary",
        customColor: "#86a6e4",
        stickers: ["q", "f", "k", "s"].map((k) => ({ k })),
      }),
      card({ id: "b", act: 1, title: "Second", chapterId: "ch2" }),
      card({ id: "c", title: "Waiting", trackAngle: 31 }),
    ],
  };
  await importStory(page, "story.md", cardsToMarkdown(story));
  await page.getByRole("button", { name: "Wheel", exact: true }).click();
  const first = page.locator('[data-scene="a"]');
  const second = page.locator('[data-scene="b"]');
  await expect(first.locator("[data-stamp]")).toHaveCount(3);
  await expect(first.getByText("+1")).toBeVisible();
  await expect(first.locator("path")).toHaveCSS("fill", "rgb(134, 166, 228)");
  await first.hover();
  await expect(page.getByText("A summary")).toBeVisible();
  await first.click();
  await second.click({ modifiers: ["Shift"] });
  await expect(page.locator('[data-selected="true"]')).toHaveCount(2);
  await page.mouse.move(1, 1);
  await page.keyboard.press("Space");
  await expect(page.getByText("A summary")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByText("A summary")).toBeHidden();
  await page.keyboard.press("ArrowRight");
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowLeft");
  await expect(first).toHaveAttribute("aria-pressed", "true");
  await page.keyboard.press("ArrowRight");
  await expect(second).toHaveAttribute("aria-pressed", "true");
  await chapterTab(page, "One").click();
  await expect(second).toHaveCount(0);
  const track = page.locator('[data-scene="c"] path');
  const path = await track.getAttribute("d");
  await page.getByPlaceholder("Untitled plot").fill("Wheel review");
  await importStory(page, "again.md", (await exported(page)).md);
  await expect(track).toHaveAttribute("d", path!);
  await first.dblclick();
  await expect(page.getByLabel("Scene title").first()).toBeVisible();
});

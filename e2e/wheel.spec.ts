import { expect, test, type Page } from "@playwright/test";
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

/** Four placed scenes and one that isn't, in a story whose first quarter is "Home". */
async function openWheel(page: Page) {
  const titles = ["Alpha", "Bravo", "Charlie", "Delta"];
  const story = {
    ...emptyStory,
    chapters: [{ id: "ch1", title: "One" }],
    dichotomy: ["N", "S", "E", "W", "Home", "Away", "Below", "Back"],
    cards: [
      ...titles.map((title) =>
        card({ id: title.toLowerCase(), act: 1, title, text: `About ${title}`, chapterId: "ch1" }),
      ),
      card({ id: "loose", title: "Loose", chapterId: "ch1" }),
    ],
  };
  await page.goto("");
  await importStory(page, "story.md", cardsToMarkdown(story));
  await page.getByRole("button", { name: "Wheel", exact: true }).click();
}
const scene = (page: Page, id: string) => page.locator(`[data-scene="${id}"]`);

test("a picked stamp goes on the wedge that is clicked, and a double-click takes it off", async ({
  page,
}) => {
  await openWheel(page);
  await page.getByRole("button", { name: "Stamps", exact: true }).click();
  const question = page.getByRole("button", { name: /Question/ }).first();
  await question.click();
  await scene(page, "alpha").click();
  const stamp = scene(page, "alpha").locator('[data-stamp="q"]');
  await expect(stamp).toBeVisible();
  await expect(scene(page, "alpha")).toHaveAttribute("aria-pressed", "false");
  await question.click();
  await stamp.dblclick();
  await expect(stamp).toHaveCount(0);
});

test("clicking a wedge makes Colours colour scenes again", async ({ page }) => {
  await openWheel(page);
  await page.getByRole("button", { name: "Colours", exact: true }).click();
  const chapter = page.getByRole("button", { name: "Chapter", exact: true });
  await chapter.click();
  await expect(chapter).toHaveAttribute("aria-pressed", "true");
  await scene(page, "alpha").click();
  await expect(chapter).toHaveAttribute("aria-pressed", "false");
});

test("Return opens the scene in focus, also after stepping to it", async ({ page }) => {
  await openWheel(page);
  const title = page.getByLabel("Scene title").first();
  await scene(page, "alpha").click();
  await page.keyboard.press("ArrowRight");
  await expect(scene(page, "bravo")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(title).toHaveValue("Bravo");
  await scene(page, "delta").focus();
  await page.keyboard.press("Enter");
  await expect(title).toHaveValue("Delta");
});

test("Space selects a scene in focus, then keeps its details open beside the others", async ({
  page,
}) => {
  await openWheel(page);
  await scene(page, "alpha").click();
  await page.mouse.move(1, 1);
  await page.keyboard.press("Space");
  await expect(page.getByText("About Alpha")).toBeVisible();
  await expect(page.getByText("One · Home")).toBeVisible();
  await scene(page, "charlie").focus();
  await page.keyboard.press("Space");
  await expect(scene(page, "charlie")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("About Charlie")).toBeHidden();
  await page.keyboard.press("Space");
  await expect(page.getByText("About Charlie")).toBeVisible();
  await expect(page.getByText("About Alpha")).toBeVisible();
  await page.getByText("About Alpha").click();
  await expect(page.getByText("About Alpha")).toBeHidden();
  await page.keyboard.press("Escape");
  await expect(page.getByText("About Charlie")).toBeHidden();
  await expect(page.locator('[data-selected="true"]')).toHaveCount(0);
});

test("clicks with Shift and Cmd select a range, and add or remove one", async ({ page }) => {
  await openWheel(page);
  const selected = page.locator('[data-selected="true"]');
  await scene(page, "alpha").click();
  await scene(page, "charlie").click({ modifiers: ["Shift"] });
  await expect(selected).toHaveCount(3);
  await scene(page, "bravo").click({ modifiers: ["ControlOrMeta"] });
  await expect(selected).toHaveCount(2);
});

test("a stamp filter fades the other scenes", async ({ page }) => {
  await openWheel(page);
  await page.getByRole("button", { name: "Stamps", exact: true }).click();
  await page
    .getByRole("button", { name: /Question/ })
    .first()
    .click();
  await scene(page, "alpha").click();
  await expect(scene(page, "bravo")).toHaveCSS("opacity", "1");
  await page.getByLabel("Dim scenes without").selectOption("q");
  await expect(scene(page, "bravo")).toHaveCSS("opacity", "0.15");
  await expect(scene(page, "alpha")).toHaveCSS("opacity", "1");
});

test("Rotate turns the ring but not the track, and Reset puts it back", async ({ page }) => {
  await openWheel(page);
  const place = async (id: string) => {
    const box = await scene(page, id).locator("path").boundingBox();
    return [box!.x, box!.y].map(Math.round);
  };
  const [ring, track] = [await place("alpha"), await place("loose")];
  await page.getByLabel("Rotate").fill("90");
  expect(await place("alpha")).not.toEqual(ring);
  expect(await place("loose")).toEqual(track);
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  expect(await place("alpha")).toEqual(ring);
});

test("help explains the wheel", async ({ page }) => {
  await openWheel(page);
  const help = page.getByText("Placed scenes go round the wheel in story order");
  await expect(help).toBeHidden();
  await page.getByRole("button", { name: "? Help" }).click();
  await expect(help).toBeVisible();
});

test("details show the words, target, threads, chapter and quarter, and Space closes them", async ({
  page,
}) => {
  const story = {
    ...emptyStory,
    chapters: [{ id: "ch1", title: "One" }],
    threads: ["Tide"],
    cards: [
      card({
        act: 1,
        title: "Storm",
        text: "It breaks",
        words: 1200,
        wordTarget: 2000,
        tags: [{ id: "t", type: "Thread", role: "auto", note: "Tide" }],
      }),
    ],
  };
  await page.goto("");
  await importStory(page, "story.md", cardsToMarkdown(story));
  await page.getByRole("button", { name: "Wheel", exact: true }).click();
  const wedge = page.locator("svg [data-scene]");
  const details = page.getByRole("button", { name: /^Storm It breaks/ });
  await wedge.hover();
  await expect(details).toHaveText(/It breaks1,200 words \/ 2,000TideOne · Familiar$/);
  await wedge.click();
  await page.mouse.move(1, 1);
  await expect(details).toBeHidden();
  await page.keyboard.press("Space");
  await expect(details).toBeVisible();
  await page.keyboard.press("Space");
  await expect(details).toBeHidden();
});

test("a right-click or a finger held on a scene opens its menu", async ({ page }) => {
  await openWheel(page);
  const menu = page.locator('[aria-label="Scene menu"]');
  await scene(page, "alpha").click({ button: "right" });
  await expect(menu.getByRole("button")).toHaveText(["Open", "Unplace", "Delete"]);
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await scene(page, "bravo").dispatchEvent("pointerdown", { pointerType: "touch" });
  await expect(menu).toBeVisible();
  await expect(scene(page, "bravo")).toHaveAttribute("aria-pressed", "true");
  await menu.getByRole("button", { name: "Unplace" }).click();
  await expect(menu).toBeHidden();
  await expect(scene(page, "bravo").locator("text")).toHaveText("Bravo");
  await page.getByRole("button", { name: /Undo/ }).click();
  await expect(page.locator("[data-scene]").nth(1)).toHaveAttribute("data-scene", "bravo");
});

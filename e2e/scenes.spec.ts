import { expect, test, type Locator, type Page } from "@playwright/test";
import type { StoryState } from "../src/model/types.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory } from "../src/testing/stories.ts";
import { chapterTab, exported, importStory } from "./helpers.ts";

const tag = { aliases: [], extra: [] };

const story: StoryState = {
  ...emptyStory,
  chapters: [
    { id: "one", title: "One" },
    { id: "two", title: "Two" },
    { id: "three", title: "Three" },
  ],
  tagLib: [
    { ...tag, id: "sea", name: "Sea", type: "Place", colour: "#cfe3f7" },
    { ...tag, id: "anna", name: "Anna", type: "Person", colour: "" },
  ],
  cards: [
    card({
      id: "a",
      title: "Alpha",
      chapterId: "one",
      act: 1,
      tags: [{ id: "l1", type: "TagLink", tagId: "sea", note: "" }],
    }),
    card({ id: "b", title: "Beta", chapterId: "one", act: 1 }),
    card({ id: "c", title: "Gamma", chapterId: "one", act: null }),
    card({ id: "d", title: "Delta", chapterId: "two", act: 1 }),
  ],
};

/** Changes less than 700 ms apart are undone together. */
const apart = (page: Page) => page.waitForTimeout(750);

const button = (within: Page | Locator, name: string) =>
  within.getByRole("button", { name, exact: true });
const region = (page: Page, name: string) => page.getByRole("region", { name, exact: true });
const scene = (page: Page, id: string) => page.locator(`[data-scene="${id}"]`);
const undo = (page: Page) => page.getByRole("button", { name: "Undo" }).click();

/** The order of the scenes on the page. */
const order = (page: Page) =>
  page
    .locator("[data-scene]")
    .evaluateAll((all) => all.map((el) => el.getAttribute("data-scene")).join(" "));

async function drag(page: Page, id: string, to: Locator, y?: number) {
  const grip = scene(page, id).getByTitle(/^Drag to/);
  await grip.dragTo(to, y === undefined ? {} : { targetPosition: { x: 60, y } });
}

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
  await importStory(page, "story.md", cardsToMarkdown(story));
  await button(page, "Scenes").click();
});

test.afterEach(() => expect(errors).toEqual([]));

test.describe("Overview", () => {
  test("a scene is renamed, added, and taken back with undo", async ({ page }) => {
    await apart(page);
    await scene(page, "a").getByLabel("Scene title").fill("Alef");
    await apart(page);
    const one = region(page, "One");
    await button(one, "Insert card here").nth(1).click();
    await expect(one.locator("[data-scene]")).toHaveCount(3);
    await expect(one.getByLabel("Scene title").nth(1)).toHaveValue("New Card");
    await undo(page);
    await expect(one.locator("[data-scene]")).toHaveCount(2);
    await expect(scene(page, "a").getByLabel("Scene title")).toHaveValue("Alef");
    await undo(page);
    await expect(scene(page, "a").getByLabel("Scene title")).toHaveValue("Alpha");
  });

  test("scenes are dragged next to others, into a column and onto a folded chapter", async ({
    page,
  }) => {
    expect(await order(page)).toBe("a b d c");
    await drag(page, "c", scene(page, "a"), 4);
    expect(await order(page)).toBe("c a b d");
    await drag(page, "a", region(page, "Three").getByText("No cards"));
    expect(await order(page)).toBe("c b d a");
    await button(page, "Collapse all").click();
    await region(page, "Scenes overview").getByRole("button", { name: "Go to One" }).click();
    await drag(page, "b", page.getByTitle(/^Three \(click to open/));
    expect(await order(page)).toBe("c");
    await button(page, "Expand all").click();
    expect(await order(page)).toBe("c d a b");
  });

  test("scenes move between the chapters and the Unplaced column", async ({ page }) => {
    const unplaced = region(page, "Unplaced");
    await expect(unplaced.locator("[data-scene]")).toHaveCount(1);
    await expect(scene(page, "c")).toContainText("One");
    await drag(page, "d", unplaced, 300);
    expect(await order(page)).toBe("a b c d");
    await expect(unplaced.locator("[data-scene]")).toHaveCount(2);
    await expect(scene(page, "d")).toContainText("Two");
    await drag(page, "c", region(page, "Three").getByText("No cards"));
    await expect(region(page, "Three").locator('[data-scene="c"]')).toBeVisible();

    await unplaced.getByRole("button", { name: /^▾ Unplaced/ }).click();
    await expect(scene(page, "d")).toBeHidden();
    await button(page, "Expand all").click();
    await expect(scene(page, "d")).toBeHidden();
    const strip = page.getByTitle(/^Unplaced \(click to open/);
    await drag(page, "a", strip);
    await strip.click();
    await expect(unplaced.locator("[data-scene]")).toHaveCount(2);
    await expect(scene(page, "a")).toContainText("One");
  });

  test("a scene added to Unplaced joins its neighbour's chapter, or the first that shows", async ({
    page,
  }) => {
    const unplaced = region(page, "Unplaced");
    await drag(page, "d", unplaced, 300);
    await button(unplaced, "Insert card here").last().click();
    await expect(unplaced.locator("[data-scene]").nth(2)).toContainText("Two");
    await expect(unplaced.getByLabel("Scene title").nth(2)).toHaveValue("New Card");
    await chapterTab(page, "Three").click();
    await expect(unplaced.getByText("No cards")).toBeVisible();
    await button(unplaced, "Insert card here").click();
    await expect(unplaced.locator("[data-scene]")).toContainText("Three");
  });

  test("Unplaced stays in sight while the chapters scroll, if there is room", async ({ page }) => {
    const chapters = Array.from({ length: 9 }, (_, i) => ({ id: `ch${i}`, title: `Ch ${i}` }));
    const cards = [
      card({ id: "a", title: "Alpha", chapterId: "ch0", act: 1 }),
      card({ id: "b", title: "Beta", chapterId: "ch0", act: null }),
    ];
    await importStory(page, "long.md", cardsToMarkdown({ ...story, chapters, cards }));
    const unplaced = region(page, "Unplaced");
    const jump = page.getByLabel("Jump to a column");
    await expect(unplaced).toBeInViewport({ ratio: 1 });
    await jump.selectOption("Ch 8");
    await expect(region(page, "Ch 8")).toBeInViewport({ ratio: 1 });
    await expect(unplaced).toBeInViewport({ ratio: 1 });
    await drag(page, "b", region(page, "Ch 8").getByText("No cards"));
    await expect(region(page, "Ch 8").locator('[data-scene="b"]')).toBeVisible();

    await page.setViewportSize({ width: 390, height: 800 });
    await expect(unplaced).toHaveCSS("position", "static");
    await jump.selectOption("Ch 0");
    await expect(region(page, "Ch 0")).toBeInViewport({ ratio: 0.9 });
    await expect(unplaced).not.toBeInViewport();
    await jump.selectOption("Unplaced");
    await expect(unplaced).toBeInViewport({ ratio: 0.9 });
  });

  test("a chapter folds by its header and opens from the map", async ({ page }) => {
    await region(page, "One")
      .getByRole("button", { name: /^▾ One/ })
      .click();
    await expect(scene(page, "a")).toBeHidden();
    await page.getByLabel("Jump to a column").selectOption("One");
    await expect(scene(page, "a")).toBeVisible();
    await chapterTab(page, "One").click();
    await expect(region(page, "Two")).toBeHidden();
    await expect(button(page, "Collapse all")).toBeHidden();
  });

  test("a double click opens the scene in Detail", async ({ page }) => {
    await scene(page, "d").dblclick({ position: { x: 4, y: 4 } });
    await expect(page.getByRole("article", { name: "Delta" })).toBeInViewport();
    await expect(button(page, "Detail")).toHaveAttribute("aria-pressed", "true");
  });

  test("a click on empty space in a column, or beside it, clears the selection", async ({
    page,
  }) => {
    const alpha = scene(page, "a");
    const spaces = [
      region(page, "Three").getByText("No cards").first(),
      page.locator("main h1 ~ section"),
    ];
    for (const space of spaces) {
      await alpha.click({ position: { x: 4, y: 4 } });
      await expect(alpha).toHaveAttribute("data-selected", "true");
      const { width = 0, height = 0 } = (await space.boundingBox()) ?? {};
      await space.click({ position: { x: width - 4, y: height - 4 } });
      await expect(alpha).toHaveAttribute("data-selected", "false");
    }
  });

  test("keys act on the selection, but not while typing", async ({ page }) => {
    await scene(page, "a").click({ position: { x: 4, y: 4 } });
    await page.keyboard.press("ControlOrMeta+ArrowRight");
    expect(await order(page)).toBe("b a d c");
    await page.keyboard.press("u");
    expect(await order(page)).toBe("b d a c");
    await scene(page, "b").getByLabel("Scene title").press("Backspace");
    await expect(page.locator("[data-scene]")).toHaveCount(4);
    await scene(page, "a").click({ position: { x: 4, y: 4 } });
    await apart(page);
    await page.keyboard.press("Delete");
    expect(await order(page)).toBe("b d c");
    await page.keyboard.press("ControlOrMeta+z");
    await expect(page.locator("[data-scene]")).toHaveCount(4);
  });
});

test.describe("Detail, as cards", () => {
  test.beforeEach(({ page }) => button(page, "Detail").click());

  test("every field of a scene is saved", async ({ page }) => {
    const beta = scene(page, "b");
    await beta.getByLabel("Scene title").fill("Bet");
    await beta.getByLabel("Words").fill("1200");
    await beta.getByLabel("Scene summary").click();
    await page.keyboard.type("It turns ");
    await page.keyboard.press("ControlOrMeta+b");
    await page.keyboard.type("dark");
    await beta.getByText("Jotter", { exact: true }).click();
    await beta.getByLabel("Jotter", { exact: true }).click();
    await page.keyboard.type("See https://example.com/a now");
    await expect(beta.getByRole("link", { name: /example\.com/ })).toBeVisible();
    await beta.getByLabel("Thread name").fill("Tide");
    await button(beta, "+ Add").click();
    await expect(beta.getByText("Thread: Tide (Start)")).toBeVisible();
    await beta.getByLabel("Tag this scene").fill("anna");
    await page.keyboard.press("Enter");
    await expect(button(beta, "Remove tag Anna")).toBeVisible();
    await beta.getByLabel("Placed or unplaced").selectOption("Unplaced");
    await expect(region(page, "Unplaced").locator('[data-scene="b"]')).toBeVisible();
    await button(beta, "+ Stamp").click();
    await button(beta, "Star stamp").click();
    const { md } = await exported(page);
    for (const part of ["### Bet", "1200", "It turns <b>dark</b>", "example.com/a", "Tide"])
      expect(md).toContain(part);
    await page.reload();
    await importStory(page, "again.md", md);
    await button(page, "Scenes").click();
    await button(page, "Detail").click();
    await expect(beta.getByLabel("Scene summary")).toHaveText("It turns dark");
    await expect(beta.getByLabel("Words")).toHaveValue("1200");
    await expect(beta.locator("[data-stamp]")).toHaveCount(1);
  });

  test("words are typed only for a scene without text", async ({ page }) => {
    const cards = [
      card({ id: "a", title: "Alpha", chapterId: "one", act: 1, draft: "<p>One two</p>" }),
      card({ id: "b", title: "Beta", chapterId: "one", act: 1 }),
    ];
    await importStory(page, "text.md", cardsToMarkdown({ ...story, cards }));
    await expect(scene(page, "a").getByLabel("Words")).toHaveValue("2");
    await expect(scene(page, "a").getByLabel("Words")).not.toBeEditable();
    await expect(scene(page, "b").getByLabel("Words")).toBeEditable();
  });

  test("a scene is added to a thread once", async ({ page }) => {
    const beta = scene(page, "b");
    for (const _ of [1, 2]) {
      await beta.getByLabel("Thread name").fill("Tide");
      await page.keyboard.press("Enter");
      await expect(beta.getByLabel("Thread name")).toHaveValue("");
    }
    await expect(beta.getByText(/^Thread: Tide/)).toHaveCount(1);
  });

  test("Start and End settle again when a scene leaves a thread", async ({ page }) => {
    for (const id of ["a", "b"]) {
      await scene(page, id).getByLabel("Thread name").fill("Tide");
      await page.keyboard.press("Enter");
    }
    await expect(scene(page, "b").getByText("Thread: Tide (End)")).toBeVisible();
    await button(scene(page, "a"), "Remove from thread Tide").click();
    await expect(scene(page, "b").getByText("Thread: Tide (Start)")).toBeVisible();
  });

  test("scenes move between the chapters and the Unplaced column", async ({ page }) => {
    await expect(region(page, "Unplaced").locator("[data-scene]")).toHaveCount(1);
    await drag(page, "c", page.getByText("No placed scenes yet"));
    await expect(region(page, "Unplaced").getByText("No unplaced scenes.")).toBeVisible();
    expect(await order(page)).toBe("a b d c");
    await drag(page, "a", region(page, "Unplaced"));
    await expect(region(page, "Unplaced").locator('[data-scene="a"]')).toBeVisible();
    await button(scene(page, "d"), "Delete this card").click();
    await scene(page, "d")
      .getByRole("button", { name: /^Click again/ })
      .click();
    expect(await order(page)).toBe("b c a");
  });

  test("the arrows swap a scene with its neighbour", async ({ page }) => {
    await expect(button(scene(page, "a"), "Move this scene earlier")).toBeDisabled();
    await button(scene(page, "a"), "Move this scene later").click();
    expect(await order(page)).toBe("b a d c");
  });

  test("a new card goes to the chosen chapter, unplaced", async ({ page }) => {
    await chapterTab(page, "Two").click();
    await button(page, "+ New Card").click();
    await expect(region(page, "Unplaced").getByLabel("Scene title")).toHaveValue("New Card");
  });

  test("Backspace in a note leaves the selected scenes alone", async ({ page }) => {
    await button(page, "List").click();
    await scene(page, "a").click();
    await button(page, "Edit scene").click();
    await region(page, "Edit scene").getByLabel("Scene summary").click();
    await page.keyboard.type("ab");
    await page.keyboard.press("Backspace");
    await expect(page.locator("[data-scene]")).toHaveCount(4);
    await expect(region(page, "Edit scene").getByLabel("Scene summary")).toHaveText("a");
  });

  test("in a narrow window the page scrolls, and unplaced scenes are after the last chapter", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 600, height: 700 });
    await expect(page.getByLabel("Show only unplaced")).toBeVisible();
    await expect(region(page, "Unplaced").locator('[data-scene="c"]')).toContainText("One");
    expect(await order(page)).toBe("a b d c");
    await scene(page, "b").scrollIntoViewIfNeeded();
    await page.mouse.wheel(0, 300);
    await expect(page.getByRole("button", { name: /One 2 scenes/ })).toBeInViewport({ ratio: 1 });
    await page.getByLabel("Show only unplaced").check();
    expect(await order(page)).toBe("c");
  });

  test("folded chapters are still folded after a reload", async ({ page }) => {
    const one = page.getByRole("button", { name: /One 2 scenes/ });
    await one.click();
    await page.reload();
    await importStory(page, "story.md", cardsToMarkdown(story));
    await button(page, "Scenes").click();
    await button(page, "Detail").click();
    await expect(one).toHaveAttribute("aria-expanded", "false");
    await expect(scene(page, "a")).toBeHidden();
    await expect(scene(page, "d")).toBeVisible();
  });

  test("Clear filters shows the placed scenes again", async ({ page }) => {
    await page.setViewportSize({ width: 600, height: 700 });
    const onlyUnplaced = page.getByLabel("Show only unplaced");
    await onlyUnplaced.check();
    await button(page, "Clear filters").click();
    await expect(onlyUnplaced).not.toBeChecked();
    await expect(page.locator("[data-scene]")).toHaveCount(4);
    await onlyUnplaced.check();
    expect(await order(page)).toBe("c");
  });
});

test.describe("Detail, as a list", () => {
  test.beforeEach(async ({ page }) => {
    await button(page, "Detail").click();
    await button(page, "List").click();
  });

  test("a click on empty space in a column clears the selection", async ({ page }) => {
    await scene(page, "a").click();
    await expect(scene(page, "a")).toHaveAttribute("data-selected", "true");
    const column = region(page, "Unplaced");
    const { height = 0 } = (await column.boundingBox()) ?? {};
    await column.click({ position: { x: 40, y: height - 10 } });
    await expect(scene(page, "a")).toHaveAttribute("data-selected", "false");
  });

  test("a range is chosen and unplaced from the menu", async ({ page }) => {
    await scene(page, "a").click();
    await scene(page, "d").click({ modifiers: ["ControlOrMeta"] });
    await scene(page, "d").click({ button: "right" });
    const menu = page.getByRole("list", { name: "Scene menu" });
    await button(menu, "Unplace 2 scenes").click();
    await expect(region(page, "Unplaced").locator("[data-scene]")).toHaveCount(3);
    await expect(menu).toBeHidden();
  });

  test("the menu stamps scenes, and deletes on a second click", async ({ page }) => {
    await scene(page, "a").click();
    await scene(page, "b").click({ modifiers: ["Shift"] });
    await scene(page, "b").click({ button: "right" });
    await button(page, "Stamp: Aa").click();
    await page.getByRole("dialog").getByLabel("Stamp text").fill("cut");
    await page.keyboard.press("Enter");
    await expect(page.locator("[data-stamp]")).toHaveText(["Aa cut", "Aa cut"]);
    await scene(page, "b").click({ button: "right" });
    await button(page, "Delete 2 scenes").click();
    await expect(page.locator("[data-scene]")).toHaveCount(4);
    await button(page, "Click again to confirm").click();
    expect(await order(page)).toBe("d c");
  });

  test("the keyboard alone selects and opens a scene", async ({ page }) => {
    await button(page, "Select Beta").focus();
    await page.keyboard.press("Space");
    await expect(button(page, "Select Beta")).toHaveAttribute("aria-pressed", "true");
    await page.keyboard.press("Enter");
    await expect(region(page, "Edit scene").getByLabel("Scene title")).toHaveValue("Beta");
  });

  test("a scene is dropped between others", async ({ page }) => {
    await scene(page, "c").dragTo(scene(page, "a"), { targetPosition: { x: 60, y: 3 } });
    expect(await order(page)).toBe("c a b d");
  });
});

test.describe("The windows", () => {
  test("Edit scene follows the scene that is clicked, moves and resizes", async ({ page }) => {
    await button(page, "Edit scene").click();
    const editor = region(page, "Edit scene");
    await expect(editor).toContainText("Click a scene to edit it here");
    // The window opens over the first scenes.
    await button(page, "Edit scene").click();
    await scene(page, "a").click({ position: { x: 4, y: 4 } });
    await button(page, "Edit scene").click();
    await expect(editor.getByLabel("Scene title")).toHaveValue("Alpha");
    await expect(editor.getByText("Scene / ch 1")).toBeVisible();
    await editor.getByLabel("Scene title").fill("Alef");
    await expect(scene(page, "a").getByLabel("Scene title")).toHaveValue("Alef");

    const pull = async (from: Locator, dx: number, dy: number) => {
      const { x, y, width, height } = (await from.boundingBox())!;
      await page.mouse.move(x + width / 2, y + height / 2);
      await page.mouse.down();
      await page.mouse.move(x + width / 2 + dx, y + height / 2 + dy, { steps: 4 });
      await page.mouse.up();
    };
    // Out of the way of the scenes.
    await pull(editor.getByText("Scene / ch 1"), 400, 60);
    await scene(page, "c").getByLabel("Scene title").click();
    await expect(editor.getByText("Unplaced / ch 1")).toBeVisible();

    const before = (await editor.boundingBox())!;
    await pull(editor.getByText("Unplaced / ch 1"), 200, -60);
    const moved = (await editor.boundingBox())!;
    await pull(editor.getByText("◢"), 40, -50);
    const after = (await editor.boundingBox())!;
    expect(moved.x - before.x).toBeCloseTo(200, 0);
    expect(moved.y - before.y).toBeCloseTo(-60, 0);
    expect(after.width - moved.width).toBeCloseTo(40, 0);
    expect(after.height - moved.height).toBeCloseTo(-50, 0);

    await page.reload();
    await button(page, "Edit scene").click();
    expect(await region(page, "Edit scene").boundingBox()).toEqual(after);
  });

  test("Colours recolours every selected scene, in one step", async ({ page }) => {
    await button(page, "Colours").click();
    const colours = region(page, "Colours");
    const corner = { position: { x: 4, y: 4 } };
    await scene(page, "a").click(corner);
    await scene(page, "d").click({ ...corner, modifiers: ["ControlOrMeta"] });
    await expect(colours).toContainText("Recolouring: 2 scenes");
    const swatch = colours.getByRole("group").getByRole("button").nth(20);
    const hex = (await swatch.getAttribute("title"))!;
    const coloured = async () =>
      (await exported(page)).md.toLowerCase().split(hex.toLowerCase()).length - 1;
    await apart(page);
    await swatch.click();
    await expect(swatch).toHaveAttribute("aria-pressed", "true");
    expect(await coloured()).toBe(2);
    await undo(page);
    expect(await coloured()).toBe(0);
    await chapterTab(page, "Two").click();
    await expect(colours).toContainText("Recolouring: Delta");
    await chapterTab(page, "All").click();
    await scene(page, "b").click(corner);
    await expect(colours).toContainText("Recolouring: Beta");
  });

  test("Colours recolours a scene, a chapter and selected text", async ({ page }) => {
    await button(page, "Colours").click();
    const colours = region(page, "Colours");
    await scene(page, "a").click({ position: { x: 4, y: 4 } });
    await expect(colours).toContainText("Recolouring: Alpha");
    const swatch = colours.getByRole("group").getByRole("button").nth(20);
    const hex = (await swatch.getAttribute("title"))!;
    await swatch.click();
    await expect(swatch).toHaveAttribute("aria-pressed", "true");
    await chapterTab(page, "Two").click();
    await button(colours, "Chapter").click();
    await expect(colours).toContainText("Recolouring: Two");
    await swatch.click();
    await chapterTab(page, "All").click();

    await button(page, "Detail").click();
    const summary = scene(page, "b").getByLabel("Scene summary");
    await summary.click();
    await page.keyboard.type("red");
    await page.keyboard.press("ControlOrMeta+a");
    await expect(button(colours, "Text")).toHaveAttribute("aria-pressed", "true");
    await colours.getByRole("button", { name: "Red", exact: true }).click();
    await button(colours, "Highlight").click();
    await colours.getByRole("group").getByRole("button").first().click();
    const styled = summary.locator("[style], font");
    await expect(styled.first()).toHaveText("red");
    const { md } = await exported(page);
    expect(md.toLowerCase().split(hex.toLowerCase())).toHaveLength(3);
    expect(md).toMatch(/background-color/);
  });

  test("Stamps are placed by clicking, dim the rest and are cleared", async ({ page }) => {
    await button(page, "Stamps").click();
    const stamps = region(page, "Stamps");
    const star = button(stamps, "Star stamp");
    await star.click();
    await scene(page, "d").click();
    await scene(page, "b").click();
    await scene(page, "b").click();
    await expect(page.locator("[data-stamp]")).toHaveCount(1);
    await star.click();
    await stamps.getByLabel("Dim scenes without").selectOption({ index: 1 });
    await expect(page.locator('[data-dimmed="true"]')).not.toHaveCount(0);
    await button(page, "Clear filters").click();
    await expect(page.locator('[data-dimmed="true"]')).toHaveCount(0);
    await button(stamps, "Clear stamps").click();
    await button(stamps, "Yes, remove all").click();
    await expect(page.locator("[data-stamp]")).toHaveCount(0);
  });
});

test("the selection is kept from view to view, and keys leave hidden scenes alone", async ({
  page,
}) => {
  await scene(page, "a").click({ position: { x: 4, y: 4 } });
  await button(page, "Wheel").click();
  await button(page, "Scenes").click();
  await button(page, "Detail").click();
  await button(page, "List").click();
  await expect(scene(page, "a")).toHaveAttribute("data-selected", "true");
  await button(page, "Overview").click();
  await expect(scene(page, "a")).toHaveAttribute("data-selected", "true");
  await chapterTab(page, "Two").click();
  await page.keyboard.press("Delete");
  await chapterTab(page, "All").click();
  await expect(page.locator("[data-scene]")).toHaveCount(4);
  await button(page, "Detail").click();
  await button(page, "Cards").click();
  await scene(page, "b").getByLabel("Scene title").click();
  await button(page, "List").click();
  await expect(page.locator('[data-selected="true"]')).toHaveCount(0);
});

test("other views say that a tag filter is on, and can end it", async ({ page }) => {
  await page.getByRole("button", { name: /^Sea 1/ }).click();
  await button(page, "Wheel").click();
  await expect(page.getByText("Tag filter: scenes tagged Sea (1 of 4)")).toBeVisible();
  const faded = page.locator('[data-dimmed="true"]');
  await expect(faded).toHaveCount(3);
  await expect(faded.first()).toHaveCSS("opacity", "0.15");
  await button(page, "Clear filter").click();
  await expect(page.getByText("Tag filter:")).toBeHidden();
  await button(page, "Scenes").click();
  await expect(page.locator('[data-dimmed="true"]')).toHaveCount(0);
});

test("a tag dims the scenes without it, and can be made and deleted", async ({ page }) => {
  await page.getByRole("button", { name: /^Sea 1/ }).click();
  await expect(page.locator('[data-dimmed="true"]')).toHaveCount(3);
  await expect(page.getByText(/1 of 4 shown/)).toBeVisible();
  await button(page, "Clear filter").click();
  await expect(page.locator('[data-dimmed="true"]')).toHaveCount(0);
  await page.getByLabel("Add tag").fill("Storm");
  await page.keyboard.press("Enter");
  await button(page, "Delete tag Storm").click();
  await expect(button(page, "Delete tag Storm")).toBeHidden();
  await button(page, "Delete tag Sea").click();
  await expect(page.getByRole("button", { name: /^Sea 1/ })).toBeVisible();
  await button(page, "Delete tag Sea").click();
  await expect(page.getByRole("button", { name: /^Sea 1/ })).toBeHidden();
});

test("with much to show, the columns scroll and the page doesn't", async ({ page }) => {
  const many = {
    ...story,
    cards: Array.from({ length: 40 }, (_, i) =>
      card({
        id: `s${i}`,
        title: `Scene ${i}`,
        chapterId: "one",
        act: 1,
      }),
    ),
  };
  await importStory(page, "many.md", cardsToMarkdown(many));
  const pageScrolls = () =>
    page.evaluate(() => document.documentElement.scrollHeight > window.innerHeight);
  expect(await pageScrolls()).toBe(false);
  await scene(page, "s39").scrollIntoViewIfNeeded();
  await expect(scene(page, "s39")).toBeInViewport();
  await button(page, "Detail").click();
  expect(await pageScrolls()).toBe(false);
  await page.setViewportSize({ width: 390, height: 700 });
  await button(page, "Overview").click();
  await expect(scene(page, "s0")).toBeVisible();
  const box = (await region(page, "One").boundingBox())!;
  expect(box.height).toBeGreaterThan(300);
  expect(box.height).toBeLessThan(700);
});

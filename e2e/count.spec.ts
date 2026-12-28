import { expect, test, type Locator, type Page } from "@playwright/test";
import type { StoryState } from "../src/model/types.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory, fullStory } from "../src/testing/stories.ts";
import { chapterTab, exported, importStory } from "./helpers.ts";

const scene = (id: string, chapterId: string, rest = {}) =>
  card({ id, chapterId, act: 1, title: `Scene ${id}`, ...rest });

const story: StoryState = {
  ...emptyStory,
  chapters: ["One", "Two"].map((title) => ({ id: title.toLowerCase(), title })),
  chapterColors: { one: "#c9dcf5" },
  wordGoal: 1000,
  // The file lists chapter Two first, and the story starts with One.
  cards: [
    scene("d", "two"),
    scene("a", "one", { words: 400 }),
    scene("b", "one", { draft: "<p>One two three</p>" }),
    scene("c", "two"),
    scene("e", "two", { act: null, words: 50 }),
  ],
};

/** Changes less than 700 ms apart are undone together. */
const apart = (page: Page) => page.waitForTimeout(750);

const button = (within: Page | Locator, name: string | RegExp) =>
  within.getByRole("button", typeof name === "string" ? { name, exact: true } : { name });
const view = (page: Page) => page.getByRole("main").getByRole("region", { name: "Count" });
const figure = (page: Page, name: string) =>
  view(page)
    .locator("dl > div")
    .filter({ has: page.getByText(name, { exact: true }) })
    .getByRole("definition");
const goal = (page: Page) => view(page).getByLabel("Goal", { exact: true });
const rows = (page: Page) => view(page).locator("tbody tr");
const words = (page: Page, id: string) => view(page).getByLabel(`Words of Scene ${id}`);
const target = (page: Page, id: string) => view(page).getByLabel(`Target of Scene ${id}`);
const unplaced = (page: Page) => view(page).getByRole("checkbox", { name: /^Include unplaced/ });
const undo = (page: Page) => button(page, /Undo/).click();

async function open(page: Page, opened: StoryState) {
  await importStory(page, "story.md", cardsToMarkdown(opened));
  await button(page, "Count").click();
}

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
  await open(page, story);
});

test.afterEach(() => expect(errors).toEqual([]));

test("the totals cover the whole book, also when chapters are chosen", async ({ page }) => {
  const note = view(page).getByText(/totals and targets are for the whole book/);
  const expectTotals = async () => {
    await expect(figure(page, "Total")).toHaveText("403");
    await expect(goal(page)).toHaveValue("1000");
    await expect(figure(page, "Remaining")).toHaveText("597");
    await expect(figure(page, "Avg per written scene")).toHaveText("202");
  };
  await expectTotals();
  await expect(note).toBeHidden();
  await chapterTab(page, "Two").click();
  await expectTotals();
  await expect(note).toBeVisible();
  await expect(rows(page).getByRole("rowheader")).toHaveText([
    "Scene d",
    "Scene c",
    "Scene e · unplaced, not counted",
  ]);
});

test("a book without scenes has nothing to count", async ({ page }) => {
  await open(page, { ...story, cards: [], wordGoal: null });
  await expect(figure(page, "Total")).toHaveText("0");
  await expect(figure(page, "Remaining")).toHaveText("—");
  await expect(figure(page, "Avg per written scene")).toHaveText("—");
  await expect(rows(page)).toHaveCount(0);
  await expect(button(view(page), "Divide goal equally")).toBeDisabled();
  await goal(page).fill("500");
  await expect(figure(page, "Remaining")).toHaveText("500");
  await expect(button(view(page), "Divide goal equally")).toBeDisabled();
});

test("the goal can be set and emptied, undone and redone", async ({ page }) => {
  await goal(page).fill("2000");
  await expect(figure(page, "Remaining")).toHaveText("1,597");
  await apart(page);
  await goal(page).fill("");
  await expect(goal(page)).toHaveAttribute("placeholder", "not set");
  await expect(goal(page)).toHaveValue("");
  await expect(figure(page, "Remaining")).toHaveText("—");
  await expect(target(page, "c")).toHaveAttribute("placeholder", "auto");
  await undo(page);
  await expect(goal(page)).toHaveValue("2000");
  await button(page, /Redo/).click();
  await expect(goal(page)).toHaveValue("");
});

test("scenes are listed in story order, with their chapter and progress", async ({ page }) => {
  await expect(rows(page).getByRole("rowheader")).toHaveText([
    "Scene a",
    "Scene b",
    "Scene d",
    "Scene c",
    "Scene e · unplaced, not counted",
  ]);
  await expect(rows(page).first().getByRole("cell").first()).toHaveText("One");
  const progress = view(page).getByRole("progressbar", { name: "Progress of Scene a" });
  await expect(progress).toHaveJSProperty("position", 1);
  await target(page, "a").fill("800");
  await expect(progress).toHaveJSProperty("position", 0.5);
});

test("Edit scene and the scene text panel follow the scene that is clicked", async ({ page }) => {
  await button(page, "Edit scene").click();
  await button(page, "Scene text").click();
  const editor = page.getByRole("region", { name: "Edit scene" });
  await rows(page).nth(1).getByRole("cell").last().click();
  await expect(editor.getByLabel("Scene title")).toHaveValue("Scene b");
  await expect(page.getByText("One two three")).toBeVisible();
  await button(view(page), "Scene a").focus();
  await page.keyboard.press("Enter");
  await expect(editor.getByLabel("Scene title")).toHaveValue("Scene a");
});

test("words are typed for a scene without text, and shares change to fit", async ({ page }) => {
  await expect(words(page, "b")).toHaveValue("3");
  await expect(words(page, "b")).not.toBeEditable();
  for (const id of ["c", "d"])
    await expect(target(page, id)).toHaveAttribute("placeholder", "~299");
  await expect(view(page)).toContainText(
    "2 unwritten scenes share the remaining 597 words: about 299 each.",
  );
  await words(page, "a").fill("100");
  await expect(figure(page, "Total")).toHaveText("103");
  await expect(target(page, "c")).toHaveAttribute("placeholder", "~449");
  await words(page, "d").fill("97");
  await expect(target(page, "c")).toHaveAttribute("placeholder", "~800");
  await expect(view(page)).toContainText("1 unwritten scene shares the remaining 800 words");
  await words(page, "d").fill("");
  await expect(target(page, "c")).toHaveAttribute("placeholder", "~449");
});

test("a scene keeps its own target until it is cleared", async ({ page }) => {
  await target(page, "c").fill("97");
  await expect(target(page, "d")).toHaveAttribute("placeholder", "~500");
  await target(page, "c").fill("");
  await expect(target(page, "c")).toHaveAttribute("placeholder", "~299");
});

test("the goal is divided equally between the counted scenes", async ({ page }) => {
  await chapterTab(page, "One").click();
  await expect(view(page)).toContainText("Targets for all 4 counted scenes:");
  await button(view(page), "Divide goal equally (250 each)").click();
  await button(page, "Whole book").click();
  for (const id of ["a", "b", "c", "d"]) await expect(target(page, id)).toHaveValue("250");
  await expect(target(page, "e")).toHaveValue("");
  await goal(page).fill("");
  await expect(button(view(page), "Divide goal equally")).toBeDisabled();
});

test("every target is set or cleared at once, and each is one Undo", async ({ page }) => {
  const all = async (value: string) => {
    for (const id of ["a", "b", "c", "d"]) await expect(target(page, id)).toHaveValue(value);
  };
  // Opening the story is a change of its own.
  await apart(page);
  await expect(button(view(page), "Set all")).toBeDisabled();
  await view(page).getByLabel("Target for every scene").fill("120");
  await button(view(page), "Set all").click();
  await all("120");
  await expect(target(page, "e")).toHaveValue("");
  await apart(page);
  await button(view(page), "Clear all targets").click();
  await all("");
  await undo(page);
  await all("120");
  await undo(page);
  await all("");
});

test("unplaced scenes count here and in the word meter, until the page reloads", async ({
  page,
}) => {
  const inMeter = page.getByRole("checkbox", { name: /^Include unplaced(?! scenes)/ });
  await expect(rows(page).last()).toHaveCSS("opacity", "0.55");
  await unplaced(page).check();
  await expect(inMeter).toBeChecked();
  await expect(figure(page, "Total")).toHaveText("453");
  await expect(page.getByText("453 / 1,000 words")).toBeVisible();
  await expect(rows(page).last().getByRole("rowheader")).toHaveText("Scene e");
  await expect(view(page)).toContainText("Targets for all 5 counted scenes:");
  await inMeter.uncheck();
  await expect(figure(page, "Total")).toHaveText("403");
  await unplaced(page).check();
  await page.reload();
  await open(page, story);
  await expect(unplaced(page)).not.toBeChecked();
});

test("a chart shows the words adding up, beside an even pace to the goal", async ({ page }) => {
  const paced = view(page).getByRole("img", { name: /by scene order vs\. even pace to goal$/ });
  await expect(paced.locator("polyline")).toHaveAttribute("points", /^10,52 .* 630,51\.79$/);
  await expect(paced.locator("line")).toHaveAttribute("y2", "10");
  await goal(page).fill("");
  const plain = view(page).getByRole("img", { name: /by scene order$/ });
  await expect(plain.locator("polyline")).toHaveCount(1);
  await expect(plain.locator("line")).toHaveCount(0);
  await open(page, { ...story, cards: story.cards.slice(1, 2) });
  await expect(rows(page)).toHaveCount(1);
  await expect(view(page).getByRole("img")).toHaveCount(0);
});

test("Count opens from the word meter of another view", async ({ page }) => {
  await button(page, "Scenes").click();
  await expect(view(page)).toBeHidden();
  await button(page, "Word count").click();
  await expect(view(page)).toBeVisible();
});

test("the goal, words and targets are kept in the file, and nothing else changes", async ({
  page,
}) => {
  await open(page, fullStory);
  await goal(page).fill("9000");
  const once = (await exported(page)).md;
  await view(page).getByLabel("Words of Third").fill("321");
  await view(page).getByLabel("Target of Third").fill("654");
  const { md } = await exported(page);
  const before = once.split("\n");
  expect(md.split("\n").filter((line) => !before.includes(line))).toEqual([
    expect.stringContaining("321"),
    expect.stringContaining("654"),
  ]);
  await page.reload();
  await importStory(page, "again.md", md);
  await button(page, "Count").click();
  await expect(goal(page)).toHaveValue("9000");
  await expect(view(page).getByLabel("Words of Third")).toHaveValue("321");
  await expect(view(page).getByLabel("Target of Third")).toHaveValue("654");
});

test("a change is in the autosaved copy", async ({ page }) => {
  await goal(page).fill("7000");
  await page.reload();
  await button(page, /Restore/).click();
  await button(page, "Count").click();
  await expect(goal(page)).toHaveValue("7000");
});

test("a tag filter dims the other scenes, and says so", async ({ page }) => {
  const tags = [{ id: "l", type: "TagLink", tagId: "sea" }];
  await open(page, {
    ...story,
    tagLib: [{ id: "sea", name: "Sea", type: "Place", colour: "", aliases: [], extra: [] }],
    cards: story.cards.map((c) => (c.id === "a" ? { ...c, tags } : c)),
  });
  await button(page, "Scenes").click();
  await button(page, /^Sea 1/).click();
  await button(page, "Count").click();
  await expect(page.getByText("Tag filter: scenes tagged Sea (1 of 5)")).toBeVisible();
  await expect(rows(page).first()).toHaveAttribute("data-dimmed", "false");
  await expect(view(page).locator('[data-scene][data-dimmed="true"]')).toHaveCount(4);
});

test("help explains the view", async ({ page }) => {
  const help = view(page).getByText(/^A scene with text is counted/);
  await expect(help).toBeHidden();
  await button(page, "? Help").click();
  await expect(help).toBeVisible();
  await button(page, "? Help").click();
  await expect(help).toBeHidden();
});

test("every control has a name", async ({ page }) => {
  const controls = view(page).locator("button, input, progress");
  await expect(controls).toHaveCount(26);
  for (const control of await controls.all()) await expect(control).toHaveAccessibleName(/\w/);
});

test("keys in a field change only the field", async ({ page }) => {
  await button(page, "Scenes").click();
  await page.getByRole("button", { name: "Select Scene a" }).press("Space");
  await button(page, "Count").click();
  await words(page, "a").click();
  await page.keyboard.press("End");
  for (const key of ["Backspace", "Delete", "ArrowLeft", "Enter"]) await page.keyboard.press(key);
  await expect(words(page, "a")).toHaveValue("40");
  await expect(rows(page)).toHaveCount(5);
});

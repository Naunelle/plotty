import { expect, test, type Locator, type Page } from "@playwright/test";
import type { StoryState } from "../src/model/types.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory, fullStory } from "../src/testing/stories.ts";
import { chapterTab, exported, importStory } from "./helpers.ts";

const scene = (id: string, chapterId: string, ...threads: string[]) =>
  card({
    id,
    chapterId,
    act: 1,
    title: `Scene ${id}`,
    draft: `<p>Text of ${id}</p>`,
    tags: threads.map((note) => ({ id: `${id}${note}`, type: "Thread", role: "auto", note })),
  });

const story: StoryState = {
  ...emptyStory,
  chapters: ["One", "Two"].map((title) => ({ id: title.toLowerCase(), title })),
  threads: ["Tide", "Letter", "Empty"],
  threadNotes: { Letter: "Who wrote it?" },
  threadColors: { Letter: "#7F77DD" },
  threadResolved: { Letter: true },
  tagLib: [{ id: "sea", name: "Sea", type: "Place", colour: "", aliases: [], extra: [] }],
  cards: [
    scene("a", "one", "Tide"),
    scene("b", "one", "Tide", "Letter"),
    scene("c", "one"),
    scene("d", "two", "Tide"),
    scene("e", "two", "Tide", "Letter"),
  ],
};

/** Changes less than 700 ms apart are undone together. */
const apart = (page: Page) => page.waitForTimeout(750);

const button = (within: Page | Locator, name: string | RegExp) =>
  within.getByRole("button", typeof name === "string" ? { name, exact: true } : { name });
const view = (page: Page) => page.getByRole("main").getByRole("region", { name: "Threads" });
const list = (page: Page) => view(page).getByRole("list", { name: "Threads" });
const lane = (page: Page, name: string) => view(page).getByRole("region", { name, exact: true });
const stops = (page: Page, name: string) => lane(page, name).getByRole("listitem");
const thread = (page: Page) => page.getByRole("region", { name: "Thread", exact: true });
const rows = (page: Page) => thread(page).getByRole("listitem");
const names = (page: Page) => list(page).locator("[aria-pressed]");
const dots = (page: Page) => view(page).locator("circle");
const editScene = (page: Page) => page.getByRole("region", { name: "Edit scene" });
const open = (page: Page, name: string) => button(list(page), name).dblclick();

/** The threads as text, such as "Tide: Start — Scene a, End — Scene b". */
const shape = async (page: Page) => {
  const lanes = await view(page).locator("section").all();
  const texts = lanes.map(async (one) => {
    const scenes = await one.getByRole("listitem").allTextContents();
    return `${await one.getAttribute("aria-label")}: ${scenes.join(", ")}`;
  });
  return Promise.all(texts);
};
const START = [
  "Tide: Start — Scene a, Step 1 — Scene b, Step 2 — Scene d, End — Scene e",
  "Letter: Start — Scene b, End — Scene e",
  "Empty: ",
];
const expectShape = (page: Page, expected: string[]) =>
  expect.poll(() => shape(page)).toEqual(expected);

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
  await importStory(page, "story.md", cardsToMarkdown(story));
  await button(page, "Threads").click();
});

test.afterEach(() => expect(errors).toEqual([]));

test("each thread is a row, from its Start to its End, for the whole story", async ({ page }) => {
  await expectShape(page, START);
  await expect(lane(page, "Empty")).toContainText("No links yet");
  await expect(page.getByText("This is the whole book.")).toBeHidden();
  await chapterTab(page, "One").click();
  await expect(page.getByText("This is the whole book.")).toBeVisible();
  await expectShape(page, START);
  // Looking at threads changes nothing in the story.
  await expect(page.getByText("✓ Exported")).toBeVisible();
});

test("without threads, it says how to begin", async ({ page }) => {
  await importStory(page, "empty.md", cardsToMarkdown({ ...story, threads: [], cards: [] }));
  await expect(view(page)).toContainText("No threads yet — add a thread to a scene first.");
  await button(view(page), "Web").click();
  await expect(view(page)).toContainText("No threads yet — add a thread to a scene first.");
});

test("Web shows a dot for each scene, larger and grey where threads meet", async ({ page }) => {
  await button(view(page), "Web").click();
  await expect(view(page).locator("polyline")).toHaveCount(3);
  await expect(dots(page)).toHaveCount(4);
  await expect(dots(page).locator("xpath=self::*[@data-meeting='true']")).toHaveCount(2);
  const label = page.getByRole("tooltip");
  await dots(page).first().hover();
  await expect(label).toHaveText("Start — Scene a");
  await dots(page).nth(1).hover();
  await expect(label).toHaveText("Tide: Step 1, Letter: Start — Scene b");
  await expect(dots(page).nth(1)).toHaveAttribute("r", "8");
  await page.mouse.move(0, 0);
  await expect(label).toBeHidden();
});

test("scenes in Web follow the order of the chapters", async ({ page }) => {
  await button(view(page), "Web").click();
  const order = () =>
    dots(page).evaluateAll((all) =>
      all
        .sort((a, b) => Number(a.getAttribute("cx")) - Number(b.getAttribute("cx")))
        .map((dot) => dot.getAttribute("data-scene")),
    );
  expect(await order()).toEqual(["a", "b", "d", "e"]);
  await chapterTab(page, "Two").dragTo(chapterTab(page, "One"), {
    targetPosition: { x: 5, y: 5 },
  });
  await expect.poll(order).toEqual(["d", "e", "a", "b"]);
});

test("a scene opens from either layout, with the mouse or with Return", async ({ page }) => {
  const title = editScene(page).getByLabel("Scene title");
  await stops(page, "Tide").nth(2).getByRole("button").click();
  await expect(title).toHaveValue("Scene d");
  await button(editScene(page), "Close this panel").click();
  await button(view(page), "Web").click();
  await dots(page).first().click();
  await expect(title).toHaveValue("Scene a");
  await button(editScene(page), "Close this panel").click();
  await dots(page).nth(1).focus();
  await expect(page.getByRole("tooltip")).toContainText("Scene b");
  await page.keyboard.press("Enter");
  await expect(title).toHaveValue("Scene b");
});

test("one thread is picked out, until it is clicked again or filters are cleared", async ({
  page,
}) => {
  const faded = view(page).locator('section[data-faded="true"]');
  const tide = button(list(page), "Tide");
  await tide.click();
  await expect(faded).toHaveCount(2);
  await expect(lane(page, "Letter")).toHaveCSS("opacity", "0.3");
  await expect(lane(page, "Tide")).toHaveCSS("opacity", "1");
  await tide.click();
  await expect(faded).toHaveCount(0);
  await button(list(page), "Letter").click();
  await button(view(page), "Web").click();
  await expect(view(page).locator('polyline[data-faded="true"]')).toHaveCount(2);
  // A scene that the thread shares stays bright.
  await expect(view(page).locator('circle[data-faded="true"]')).toHaveCount(2);
  await button(page, "Clear filters").click();
  await expect(view(page).locator('[data-faded="true"]')).toHaveCount(0);
});

test("a tag filter dims scenes in both layouts, and says so", async ({ page }) => {
  const cards = story.cards.map((c) =>
    c.id === "a" ? { ...c, tags: [...c.tags, { id: "l", type: "TagLink", tagId: "sea" }] } : c,
  );
  await importStory(page, "tagged.md", cardsToMarkdown({ ...story, cards }));
  await button(page, "Scenes").click();
  await button(page, /^Sea 1/).click();
  await button(page, "Threads").click();
  await expect(page.getByText("Tag filter: scenes tagged Sea (1 of 5)")).toBeVisible();
  await expect(view(page).locator('[data-scene][data-dimmed="true"]')).toHaveCount(5);
  await button(view(page), "Web").click();
  await expect(view(page).locator('[data-scene][data-dimmed="true"]')).toHaveCount(3);
});

test("a thread is added, unless its name is taken", async ({ page }) => {
  await apart(page);
  const dialog = page.getByRole("dialog");
  await button(view(page), "+ New thread").click();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  await page.keyboard.type("Tide");
  await page.keyboard.press("Enter");
  await expect(dialog.getByRole("alert")).toHaveText("A thread with that name already exists.");
  await page.keyboard.type(" two");
  await expect(dialog.getByRole("alert")).toBeHidden();
  await button(dialog, "Add").click();
  await expect(dialog).toBeHidden();
  await expect(names(page)).toHaveText(["Tide", "Letter", "Empty", "Tide two"]);
  await button(page, /Undo/).click();
  await expect(names(page)).toHaveText(["Tide", "Letter", "Empty"]);
  await button(page, /Redo/).click();
  await expect(names(page)).toHaveText(["Tide", "Letter", "Empty", "Tide two"]);
});

test("a thread is marked as resolved, here and in its window", async ({ page }) => {
  const row = list(page).getByRole("listitem").filter({ hasText: "Tide" });
  await expect(row).toHaveAttribute("data-resolved", "false");
  await page.getByLabel("Resolved: Tide").check();
  await expect(row).toHaveAttribute("data-resolved", "true");
  await open(page, "Tide");
  const resolved = thread(page).getByRole("checkbox", { name: /^Resolved/ });
  await expect(resolved).toBeChecked();
  expect((await exported(page)).md).toMatch(/## ThreadResolved\n- Tide\n- Letter\n/);
  await resolved.uncheck();
  await expect(page.getByLabel("Resolved: Tide")).not.toBeChecked();
});

test("the window opens from every place that names a thread", async ({ page }) => {
  const name = thread(page).getByLabel("Thread name");
  const close = () => button(thread(page), "Close").click();
  await open(page, "Letter");
  await expect(name).toHaveValue("Letter");
  await close();
  await button(list(page), "Edit thread Tide").click();
  await expect(name).toHaveValue("Tide");
  await close();
  await button(lane(page, "Letter"), "Letter").dblclick();
  await expect(name).toHaveValue("Letter");
  await close();
  await button(lane(page, "Empty"), "Empty").focus();
  await page.keyboard.press("Enter");
  await expect(name).toHaveValue("Empty");
  await close();
  await button(view(page), "Web").click();
  await button(view(page).locator("svg"), "Edit thread Tide").dblclick();
  await expect(name).toHaveValue("Tide");
  await close();
  await button(view(page).locator("svg"), "Edit thread Letter").focus();
  await page.keyboard.press("Enter");
  await expect(name).toHaveValue("Letter");
});

test("links are changed in Swimlanes, and only read in Web", async ({ page }) => {
  await button(view(page), "Web").click();
  await button(list(page), "Edit thread Tide").click();
  await expect(thread(page)).toContainText("Switch to Swimlanes to add or change links.");
  await expect(rows(page)).toHaveCount(4);
  await expect(thread(page).getByLabel("Scene to add")).toBeHidden();
  await expect(button(thread(page), /^Take/)).toHaveCount(0);
  await button(view(page), "Swimlanes").dispatchEvent("click");
  await expect(thread(page)).not.toContainText("Switch to Swimlanes");
  await expect(button(thread(page), /^Take/)).toHaveCount(4);
});

test("a thread is renamed everywhere, unless the name is taken", async ({ page }) => {
  await button(list(page), "Letter").click();
  await button(list(page), "Edit thread Letter").click();
  const name = thread(page).getByLabel("Thread name");
  await name.fill("Tide");
  await page.keyboard.press("Enter");
  await expect(thread(page).getByRole("alert")).toHaveText(
    "A thread with that name already exists.",
  );
  await expect(names(page)).toHaveText(["Tide", "Letter", "Empty"]);
  await name.fill("Post");
  await expect(thread(page).getByRole("alert")).toBeHidden();
  await page.keyboard.press("Enter");
  await expect(names(page)).toHaveText(["Tide", "Post", "Empty"]);
  await expect(name).toHaveValue("Post");
  await expect(stops(page, "Post")).toHaveCount(2);
  await expect(thread(page).getByLabel("Notes / commentary")).toHaveValue("Who wrote it?");
  await expect(button(thread(page), "Violet")).toHaveAttribute("aria-pressed", "true");
  // It is still the thread that is picked out.
  await expect(button(list(page), "Post")).toHaveAttribute("aria-pressed", "true");
  await name.fill("Oops");
  await page.keyboard.press("Escape");
  await expect(name).toHaveValue("Post");
});

test("a thread gets a colour, and goes back to its own", async ({ page }) => {
  await open(page, "Tide");
  const chip = stops(page, "Tide").first().getByRole("button");
  const before = await chip.evaluate((el) => getComputedStyle(el).backgroundColor);
  await button(thread(page), "Violet").click();
  await expect(chip).toHaveCSS("background-color", "rgb(127, 119, 221)");
  await button(thread(page), "Reset to auto").click();
  await expect(chip).toHaveCSS("background-color", before);
  await expect(button(thread(page), "Reset to auto")).toBeHidden();
});

test("scenes join and leave a thread from its window, and the roles settle", async ({ page }) => {
  await open(page, "Letter");
  const choice = thread(page).getByLabel("Scene to add");
  await expect(choice.getByRole("option")).toHaveText([
    "Choose a scene...",
    "Scene a",
    "Scene c",
    "Scene d",
  ]);
  await choice.selectOption("Scene a");
  await button(thread(page), "+ Add scene").click();
  await expect(rows(page)).toHaveText([/Start Scene a/, /Step 1 Scene b/, /End Scene e/]);
  await expect(choice.getByRole("option")).toHaveCount(3);
  await button(thread(page), "Take Scene e out of the thread").click();
  await expect(rows(page)).toHaveText([/Start Scene a/, /End Scene b/]);
  await expect(stops(page, "Tide")).toHaveCount(4);
});

test("a new card for a thread is unplaced, in the last chapter", async ({ page }) => {
  await open(page, "Empty");
  await expect(thread(page)).toContainText("None yet.");
  await expect(button(thread(page), "Show scene text")).toBeHidden();
  await button(thread(page), "+ New unplaced card").click();
  await page.keyboard.press("Escape");
  await expect(thread(page)).toContainText("None yet.");
  await button(thread(page), "+ New unplaced card").click();
  await thread(page).getByLabel("Title of the new card").fill("Low water");
  await page.keyboard.press("Enter");
  await expect(rows(page)).toHaveText([/Start Low water/]);
  const { md } = await exported(page);
  expect(md).toMatch(/### Low water\n(- .*\n)*- chapterId: two/);
});

test("the notes on a thread are kept, and typing in them has its own undo", async ({ page }) => {
  await open(page, "Tide");
  await button(thread(page), "Teal").click();
  await apart(page);
  const notes = thread(page).getByLabel("Notes / commentary");
  await notes.click();
  await page.keyboard.type("High | low");
  await page.keyboard.press("Enter");
  await page.keyboard.type("water");
  await expect(notes).toHaveValue("High | low\nwater");
  await page.keyboard.press("ControlOrMeta+z");
  await expect(button(thread(page), "Teal")).toHaveAttribute("aria-pressed", "true");
  await notes.fill("High | low\nwater");
  const { md } = await exported(page);
  await page.reload();
  await button(page, "Threads").click();
  await importStory(page, "again.md", md);
  await open(page, "Tide");
  await expect(notes).toHaveValue("High | low\nwater");
});

test("the scenes of a thread are read in the text panel", async ({ page }) => {
  const text = page.getByRole("textbox", { name: /^(Text of|Scene text)/ });
  await open(page, "Tide");
  await rows(page).nth(1).getByRole("button").first().click();
  await expect(text).toHaveText(["Text of b"]);
  await rows(page)
    .nth(3)
    .getByRole("button")
    .first()
    .click({ modifiers: ["Shift"] });
  await expect(text).toHaveText(["Text of b", "Text of d", "Text of e"]);
  await rows(page)
    .nth(2)
    .getByRole("button")
    .first()
    .click({ modifiers: ["ControlOrMeta"] });
  await expect(text).toHaveText(["Text of b", "Text of e"]);
  await button(thread(page), "Show scene text").click();
  await expect(thread(page)).toBeHidden();
  await expect(text).toHaveText(["Text of a", "Text of b", "Text of d", "Text of e"]);
});

test("the window goes from thread to thread, and takes one away", async ({ page }) => {
  await open(page, "Tide");
  await thread(page).getByLabel("Switch to another thread").selectOption("Letter");
  await expect(thread(page).getByLabel("Thread name")).toHaveValue("Letter");
  await expect(rows(page)).toHaveCount(2);
  await apart(page);
  await button(thread(page), "Delete this thread").click();
  await expect(names(page)).toHaveCount(3);
  await button(thread(page), /^Click again to confirm/).click();
  await expect(thread(page)).toBeHidden();
  await expect(names(page)).toHaveText(["Tide", "Empty"]);
  await expect(stops(page, "Tide")).toHaveCount(4);
  await button(page, /Undo/).click();
  await expectShape(page, START);
});

test("the window is dragged, stays in reach and is found where it was left", async ({ page }) => {
  await open(page, "Tide");
  const bar = thread(page).getByTitle("Drag to move");
  const from = (await bar.boundingBox())!;
  await page.mouse.move(from.x + 90, from.y + 10);
  await page.mouse.down();
  await page.mouse.move(from.x + 140, from.y + 40);
  await page.mouse.up();
  const left = (await thread(page).boundingBox())!;
  expect(left.x - from.x).toBeCloseTo(49, -1);
  await page.reload();
  await importStory(page, "story.md", cardsToMarkdown(story));
  await button(page, "Threads").click();
  await open(page, "Tide");
  expect(await thread(page).boundingBox()).toEqual(left);
  await page.setViewportSize({ width: 500, height: 720 });
  await expect
    .poll(async () => {
      const box = (await thread(page).boundingBox())!;
      return box.x >= 0 && box.x + box.width <= 500;
    })
    .toBe(true);
});

test("the links of every thread are cleared, and Undo brings them back", async ({ page }) => {
  await apart(page);
  await button(view(page), "Clear Threads…").click();
  await expect(page.getByRole("dialog")).toContainText("Undo brings it back.");
  await button(page.getByRole("dialog"), "Cancel").click();
  await expectShape(page, START);
  await button(view(page), "Clear Threads…").click();
  await button(page.getByRole("dialog"), "Clear links only").click();
  await expectShape(page, ["Tide: ", "Letter: ", "Empty: "]);
  await button(page, /Undo/).click();
  await expectShape(page, START);
});

test("every thread is cleared, and the scenes stay", async ({ page }) => {
  await apart(page);
  await button(view(page), "Clear Threads…").click();
  await page.getByRole("radio", { name: /Clear hubs/ }).check();
  await button(page.getByRole("dialog"), "Clear hubs & links").click();
  await expect(list(page)).toHaveText("None");
  await expect(view(page)).toContainText("No threads yet");
  const { md } = await exported(page);
  expect(md.match(/^### Scene/gm)).toHaveLength(5);
  expect(md).not.toMatch(/Thread \|/);
  // A thread made later with the same name starts afresh.
  await button(view(page), "+ New thread").click();
  await page.keyboard.type("Letter");
  await page.keyboard.press("Enter");
  await expect(page.getByLabel("Resolved: Letter")).not.toBeChecked();
  await apart(page);
  await open(page, "Letter");
  await expect(button(thread(page), "Violet")).toHaveAttribute("aria-pressed", "false");
});

test("threads are kept in the file, and one change changes nothing else", async ({ page }) => {
  await importStory(page, "full.md", cardsToMarkdown(fullStory));
  await expect(names(page)).toHaveText(["The letter", "Tide", "Empty one"]);
  await page.getByLabel("Plot title").fill("Moved");
  const before = (await exported(page)).md;
  await page.getByLabel("Resolved: The letter").check();
  const { md } = await exported(page);
  const lines = before.split("\n");
  expect(md.split("\n").filter((line) => !lines.includes(line))).toEqual([]);
  expect(md).toContain("## ThreadResolved\n- The letter\n- Tide\n");
  const shown = await shape(page);
  await page.reload();
  await button(page, "Threads").click();
  await importStory(page, "again.md", md);
  await expectShape(page, shown);
  await expect(page.getByLabel("Resolved: The letter")).toBeChecked();
});

test("a change is offered again after a reload", async ({ page }) => {
  await page.getByLabel("Resolved: Tide").check();
  await page.reload();
  await button(page, /Restore/).click();
  await button(page, "Threads").click();
  await expect(page.getByLabel("Resolved: Tide")).toBeChecked();
});

test("every control has a name", async ({ page }) => {
  await open(page, "Tide");
  const controls = page
    .getByRole("main")
    .locator("button, select, input, textarea, [role='button']");
  await expect(controls.first()).toBeVisible();
  const unnamed = await controls.evaluateAll(
    (all) =>
      all.filter((el) => {
        const labels = el instanceof HTMLInputElement ? (el.labels?.length ?? 0) : 0;
        const inLabel = !!el.closest("label") || labels > 0;
        return !(el.getAttribute("aria-label") ?? el.textContent)?.trim() && !inLabel;
      }).length,
  );
  expect(unnamed).toBe(0);
});

test("help explains the view", async ({ page }) => {
  await expect(page.getByText("A thread runs from a first scene")).toBeHidden();
  await button(page, "? Help").click();
  await expect(page.getByText("A thread runs from a first scene")).toBeVisible();
});

import { expect, test, type Locator, type Page } from "@playwright/test";
import { Idea, INK_LIMIT, blankIdea } from "../src/model/idea.ts";
import type { IdeaData, StoryState } from "../src/model/types.ts";
import { PASTEL_PALETTE } from "../src/model/palettes.ts";
import { cardsToMarkdown, markdownToCards } from "../src/storage/markdown.ts";
import { card, emptyStory } from "../src/testing/stories.ts";
import { exported, importStory } from "./helpers.ts";

const idea = (id: string, x: number, y: number, rest: Partial<IdeaData> = {}) =>
  blankIdea({ id, text: `Idea ${id}`, x, y, ...rest });

const story: StoryState = {
  ...emptyStory,
  chapters: ["One", "Two"].map((title) => ({ id: title.toLowerCase(), title })),
  cards: [
    card({ id: "s1", chapterId: "one", act: 1, title: "Storm", text: "<p><b>Rain</b></p>" }),
    card({ id: "s2", chapterId: "two", title: "Calm" }),
  ],
  ideas: [
    idea("a", 30, 40, { type: "Place" }),
    idea("b", 200, 40),
    idea("c", 370, 40, { ink: "p0:u:2s.2s.2s.0" }),
    idea("p", 400, 200, { status: "parked" }),
    idea("u", 500, 200, { status: "used", note: "Merged" }),
  ],
};

const PINK = PASTEL_PALETTE[0][0];

/** Changes less than 700 ms apart are undone together. */
const apart = (page: Page) => page.waitForTimeout(750);
/** Cards glide to a new place. */
const settled = (page: Page) => page.waitForTimeout(350);

const button = (within: Page | Locator, name: string | RegExp) =>
  within.getByRole("button", typeof name === "string" ? { name, exact: true } : { name });
const view = (page: Page) => page.getByRole("main").getByRole("region", { name: "Ideas" });
const cards = (page: Page) => view(page).locator("[data-idea]");
const at = (page: Page, id: string) => view(page).locator(`[data-idea="${id}"]`);
const chosen = (page: Page) => view(page).locator('[data-idea][aria-pressed="true"]');
const place = (page: Page, name: string) => view(page).locator(`[data-idea-drop="${name}"]`);
const capture = (page: Page) => view(page).getByLabel("New idea");
const message = (page: Page) => view(page).locator("output");
const sketchTab = (page: Page) => button(view(page), "SKETCH");
const panel = (page: Page) => view(page).getByRole("complementary", { name: "Sketch panel" });
const pad = (page: Page) => panel(page).getByLabel("Sketch", { exact: true });
const ground = (page: Page) => cards(page).first().locator("..");
const board = (page: Page) => ground(page).locator("..");
const map = (page: Page) => button(view(page), "Map of the board");
const menu = (page: Page) => page.getByRole("list", { name: "Idea menu" });
const undo = (page: Page) =>
  button(page, /↶|^.?\s?Undo$/)
    .first()
    .click();

/** An export without changes since the last one asks first, so tests read everything from one. */
const saved = async (page: Page) => markdownToCards((await exported(page)).md);
const savedIdea = async (page: Page, id: string) =>
  (await saved(page)).ideas.find((i) => i.id === id)!;
/** Where the cards are on the board, by their ids. */
async function places(page: Page): Promise<Record<string, number[]>> {
  const all = await cards(page).evaluateAll((found) =>
    found.map((el): [string, number[]] => [
      el.getAttribute("data-idea") ?? "",
      el instanceof HTMLElement ? [el.offsetLeft, el.offsetTop] : [],
    ]),
  );
  return Object.fromEntries(all);
}

async function pull(page: Page, from: Locator, by: { x: number; y: number }) {
  const box = (await from.boundingBox())!;
  const [x, y] = [box.x + 12, box.y + 12];
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x + by.x, y + by.y, { steps: 5 });
  await page.mouse.up();
}
async function dropOn(page: Page, from: Locator, to: Locator) {
  const [a, b] = [(await from.boundingBox())!, (await to.boundingBox())!];
  await pull(page, from, { x: b.x + 20 - a.x - 12, y: b.y + 12 - a.y - 12 });
}
/** Draws on the sketch, from and to places given as parts of its size. */
async function draw(page: Page, from: [number, number], to: [number, number]) {
  const { x, y, width, height } = (await pad(page).boundingBox())!;
  await page.mouse.move(x + from[0] * width, y + from[1] * height);
  await page.mouse.down();
  await page.mouse.move(x + to[0] * width, y + to[1] * height, { steps: 8 });
  await page.mouse.up();
}
/** The colour of the sketch at a place given in its own units: red, green, blue and how opaque. */
const inkAt = (canvas: Locator, x: number, y: number) =>
  canvas.evaluate(
    (el, [px, py]) =>
      el instanceof HTMLCanvasElement
        ? [...el.getContext("2d")!.getImageData(px, py, 1, 1).data]
        : [],
    [x, y],
  );

async function open(page: Page, opened: StoryState) {
  await importStory(page, "story.md", cardsToMarkdown(opened));
  await button(page, "Ideas").click();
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

test("Return adds an idea of the chosen type, in the part of the board in view", async ({
  page,
}) => {
  await capture(page).fill("  Fog  ");
  await page.keyboard.press("Enter");
  await expect(capture(page)).toHaveValue("");
  await expect(capture(page)).toBeFocused();
  await page.keyboard.press("Enter");
  await page.keyboard.type("   ");
  await page.keyboard.press("Enter");
  await expect(cards(page)).toHaveCount(4);
  await capture(page).fill("");
  await board(page).evaluate((el) => el.scrollTo({ left: 10_000 }));
  await button(view(page), "Person").click();
  await capture(page).fill("Tom");
  await capture(page).press("Enter");
  await expect(button(view(page), "Tom")).toBeInViewport({ ratio: 1 });
  const { ideas } = await saved(page);
  expect(ideas.slice(-2).map((i) => [i.text, i.type])).toEqual([
    ["Fog", "Event"],
    ["Tom", "Person"],
  ]);
});

test("an empty board says how to start", async ({ page }) => {
  await open(page, { ...story, ideas: [] });
  await expect(view(page)).toContainText("No ideas yet. Type one above.");
  await capture(page).fill("Fog");
  await capture(page).press("Enter");
  await expect(view(page)).not.toContainText("No ideas yet");
});

test("in Free a card stays where it is put, inside the board, and Undo puts it back", async ({
  page,
}) => {
  await apart(page);
  await pull(page, at(page, "a"), { x: 60, y: 90 });
  await settled(page);
  expect((await places(page)).a).toEqual([90, 130]);
  await expect(chosen(page)).toHaveCount(0);
  await expect(panel(page)).toHaveCount(0);
  await apart(page);
  await pull(page, at(page, "a"), { x: 0, y: -400 });
  expect(await savedIdea(page, "a")).toMatchObject({ x: 90, y: 0 });
  await undo(page);
  await undo(page);
  expect(await savedIdea(page, "a")).toMatchObject({ x: 30, y: 40 });
});

test("cards can snap to the grid while dragging", async ({ page }) => {
  await view(page).getByLabel("Snap while dragging").check();
  await pull(page, at(page, "a"), { x: 60, y: 90 });
  expect(await savedIdea(page, "a")).toMatchObject({ x: 160, y: 112 });
});

test("in Grid cards fill the columns, and make room for one that is dragged", async ({ page }) => {
  await button(view(page), "Grid").click();
  await settled(page);
  expect(await places(page)).toEqual({ a: [14, 14], b: [160, 14], c: [306, 14] });
  await view(page)
    .getByLabel(/^Columns/)
    .fill("2");
  await settled(page);
  expect(await places(page)).toEqual({ a: [14, 14], b: [160, 14], c: [14, 112] });
  await pull(page, at(page, "a"), { x: 0, y: 98 });
  await settled(page);
  expect(await places(page)).toEqual({ b: [14, 14], c: [160, 14], a: [14, 112] });
  const { ideas } = await saved(page);
  expect(ideas.map((i) => i.id)).toEqual(["b", "c", "a", "p", "u"]);
  expect(ideas[2]).toMatchObject({ x: 30, y: 40 });
});

test("Tidy up and Shuffle move every card, and one Undo puts them back", async ({ page }) => {
  await apart(page);
  const before = await places(page);
  await button(view(page), "Tidy up").click();
  await settled(page);
  expect(await places(page)).toEqual({ a: [14, 14], b: [160, 14], c: [306, 14] });
  await undo(page);
  await settled(page);
  expect(await places(page)).toEqual(before);
  await button(view(page), "Shuffle").click();
  await settled(page);
  expect(await places(page)).not.toEqual(before);
  await undo(page);
  await settled(page);
  expect(await places(page)).toEqual(before);
});

test("the board moves by dragging it, and by its map", async ({ page }) => {
  const left = () => board(page).evaluate((el) => el.scrollLeft);
  const { x, y, width, height } = (await board(page).boundingBox())!;
  await page.mouse.move(x + 400, y + height - 40);
  await page.mouse.down();
  await page.mouse.move(x + 100, y + height - 40, { steps: 4 });
  await page.mouse.up();
  expect(await left()).toBe(300);
  await map(page).click({ position: { x: 130, y: 10 } });
  await expect.poll(left).toBeGreaterThan(width - 10);
  await settled(page);
  await map(page).press("Enter");
  expect(await left()).toBe(0);
});

test("every card can be reached in a window narrower than the one it was put in", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 700 });
  const far = [idea("far", 1900, 40), idea("low", 30, 900), idea("out", -300, -300)];
  await open(page, { ...story, ideas: [...story.ideas!, ...far] });
  const reached = async (id: string) => {
    await at(page, id).scrollIntoViewIfNeeded();
    const [card, seen] = [(await at(page, id).boundingBox())!, (await board(page).boundingBox())!];
    expect(card.x).toBeGreaterThanOrEqual(seen.x);
    expect(card.x + card.width).toBeLessThanOrEqual(seen.x + seen.width);
    expect(card.y).toBeGreaterThanOrEqual(seen.y);
    expect(card.y + card.height).toBeLessThanOrEqual(seen.y + seen.height);
  };
  for (const id of ["far", "low", "out"]) await reached(id);
  await button(view(page), "Grid").click();
  await settled(page);
  for (const id of ["a", "far", "out"]) await reached(id);
});

test("clicks select ideas, and a click on the empty board none", async ({ page }) => {
  await at(page, "a").click({ modifiers: ["Shift"] });
  await at(page, "b").click({ modifiers: ["ControlOrMeta"] });
  await expect(chosen(page)).toHaveCount(2);
  await at(page, "a").click({ modifiers: ["ControlOrMeta"] });
  await expect(chosen(page)).toHaveCount(1);
  await expect(panel(page)).toHaveCount(0);
  await ground(page).click({ position: { x: 30, y: 250 } });
  await expect(chosen(page)).toHaveCount(0);
  await at(page, "a").press("Space");
  await expect(chosen(page)).toHaveCount(1);
  await at(page, "a").press("Escape");
  await expect(chosen(page)).toHaveCount(0);
});

test("merging makes one card with all the words and sketches", async ({ page }) => {
  await apart(page);
  await at(page, "c").click({ modifiers: ["Shift"] });
  await expect(button(view(page), /^Merge/)).toHaveCount(0);
  await at(page, "a").click({ modifiers: ["Shift"] });
  await button(view(page), "Merge 2 cards").click();
  await expect(message(page)).toHaveText("2 ideas merged. Undo brings them back.");
  await expect(cards(page)).toHaveCount(2);
  await expect(chosen(page)).toHaveText("Idea c\nIdea a");
  await expect(view(page).getByRole("region", { name: "Used" }).getByRole("button")).toHaveCount(3);
  const { ideas } = await saved(page);
  expect(ideas.find((i) => i.text.includes("\n"))).toMatchObject({
    x: 370,
    ink: "p0:u:2s.2s.2s.0",
  });
  await undo(page);
  await expect(cards(page)).toHaveCount(3);
});

test("Pair shows two different ideas, and asks for more when there is only one", async ({
  page,
}) => {
  await button(view(page), "Pair").click();
  await expect(message(page)).toHaveText(
    /^Idea (\w)\s+\+\s+Idea (?!\1)\w\s+—\s+what connects them\?$/,
  );
  await open(page, { ...story, ideas: [idea("a", 0, 0)] });
  await button(view(page), "Pair").click();
  await expect(message(page)).toHaveText("Add at least two ideas to pair.");
});

test("a burst counts five minutes, and Stop ends it early", async ({ page }) => {
  await page.clock.install();
  await button(view(page), "5-min burst").click();
  await expect(capture(page)).toBeFocused();
  await expect(button(view(page), "5-min burst")).toHaveCount(0);
  await page.clock.runFor(80_000);
  await expect(view(page)).toContainText("1:20 elapsed, 3:40 left");
  await button(view(page), "Stop").click();
  await button(view(page), "5-min burst").click();
  await page.clock.runFor(301_000);
  await expect(view(page)).toContainText("Time’s up");
  await button(view(page), "Close").click();
  await expect(view(page).getByRole("progressbar")).toHaveCount(0);
});

test("an idea can be parked by dragging or with the button, and comes back", async ({ page }) => {
  const parked = view(page).getByRole("region", { name: "Parked" });
  await dropOn(page, at(page, "a"), place(page, "parked"));
  await expect(parked.getByRole("button")).toHaveText(["Idea a ↑", "Idea p ↑"]);
  await at(page, "b").click();
  await button(panel(page), "Park").click();
  await expect(panel(page)).toContainText("Tap a card to write or sketch on it.");
  await sketchTab(page).click();
  await button(parked, "Idea a ↑").click();
  await expect(at(page, "a")).toBeVisible();
  const { ideas } = await saved(page);
  expect(ideas[0]).toMatchObject({ status: "board", x: 30, y: 40 });
  expect(ideas[1].status).toBe("parked");
});

test("dropping an idea on New unplaced scene makes a scene of it", async ({ page }) => {
  const text = `${"x".repeat(81)}\nmore`;
  await open(page, { ...story, ideas: [idea("a", 30, 40, { text })] });
  await apart(page);
  await dropOn(page, at(page, "a"), place(page, "new"));
  await expect(message(page)).toHaveText(`New unplaced scene made: ${"x".repeat(80)}`);
  const { cards: scenes, ideas } = await saved(page);
  expect(scenes).toHaveLength(3);
  expect(scenes[2]).toMatchObject({ title: "x".repeat(80), text, act: null, chapterId: "two" });
  expect(ideas[0]).toMatchObject({ status: "used", note: `New scene: ${"x".repeat(80)}` });
  await undo(page);
  await expect(at(page, "a")).toBeVisible();
  expect((await saved(page)).cards).toHaveLength(2);
});

test("an idea dropped on a scene goes at the end of its summary, which keeps its look", async ({
  page,
}) => {
  await dropOn(page, at(page, "a"), place(page, "scene:s1"));
  await expect(message(page)).toHaveText("“Idea a” added to Storm");
  expect((await saved(page)).cards[0].text).toBe("<p><b>Rain</b></p><p>Idea a</p>");
});

test("the same works from the keyboard and from the card's menu", async ({ page }) => {
  await at(page, "a").press("Enter");
  await button(panel(page), /^Use/).press("Enter");
  await button(menu(page), "New scene").press("Enter");
  await expect(message(page)).toHaveText("New unplaced scene made: Idea a");
  await at(page, "b").click({ button: "right" });
  await button(menu(page), "Add to scene…").click();
  await button(page.getByRole("dialog"), "Calm").press("Enter");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await at(page, "c").click({ button: "right" });
  await button(menu(page), "Park").click();
  await expect(cards(page)).toHaveCount(0);
  const { cards: scenes } = await saved(page);
  expect(scenes.map((c) => [c.title, c.text])).toEqual([
    ["Storm", "<p><b>Rain</b></p>"],
    ["Calm", "Idea b"],
    ["Idea a", ""],
  ]);
});

test("a used idea comes back, and the scene it made stays", async ({ page }) => {
  await dropOn(page, at(page, "a"), place(page, "new"));
  const used = view(page).getByRole("region", { name: "Used" });
  await expect(button(used, "Idea a")).toHaveAttribute("title", "New scene: Idea a");
  await button(used, "Idea a").click();
  await expect(at(page, "a")).toBeVisible();
  expect((await saved(page)).cards).toHaveLength(3);
});

test("Colours recolours the selected ideas, and their type stays", async ({ page }) => {
  await button(page, "Colours").click();
  const colours = page.getByRole("region", { name: "Colours" });
  await expect(colours).toContainText("Click an idea to choose what to recolour");
  await at(page, "a").click({ modifiers: ["Shift"] });
  await expect(colours).toContainText("Recolouring: Idea a");
  await at(page, "b").click({ modifiers: ["Shift"] });
  await expect(colours).toContainText("Recolouring: 2 ideas");
  await button(colours, PINK).click();
  const { ideas } = await saved(page);
  expect(ideas.slice(0, 2).map((i) => [i.colour, i.type])).toEqual([
    [PINK, "Place"],
    [PINK, "Event"],
  ]);
  await button(colours, "Automatic colour").click();
  expect((await savedIdea(page, "a")).colour).toBe("");
  await button(page, "Scenes").click();
  await expect(button(colours, "Scene")).toBeVisible();
});

test("ideas survive being exported and imported, and the layout starts again", async ({ page }) => {
  const ideas = story.ideas!.map((i) => ({ ...i, colour: "#aabbcc", ink: "m2:3w:5k.5k.1e.0" }));
  await open(page, { ...story, ideas });
  await capture(page).fill("Extra");
  await capture(page).press("Enter");
  const { md } = await exported(page);
  await button(view(page), "Grid").click();
  await view(page)
    .getByLabel(/^Columns/)
    .fill("6");
  await view(page).getByLabel("Snap while dragging").check();
  await page.reload();
  await importStory(page, "again.md", md);
  await button(page, "Ideas").click();
  expect(markdownToCards(md).ideas.slice(0, -1)).toEqual(ideas);
  await expect(cards(page)).toHaveCount(4);
  await capture(page).fill("More");
  await capture(page).press("Enter");
  expect((await saved(page)).ideas.slice(0, -2)).toEqual(ideas);
  await expect(button(view(page), "Free")).toHaveAttribute("aria-pressed", "true");
  await expect(view(page).getByLabel(/^Columns/)).toHaveValue("4");
  await expect(view(page).getByLabel("Snap while dragging")).not.toBeChecked();
});

test("the panel changes an idea's words and type, and keys there only write", async ({ page }) => {
  await at(page, "a").click();
  const words = panel(page).getByLabel("Words of this idea");
  await words.fill("Harbour");
  await words.press("Backspace");
  await words.press("Delete");
  await button(panel(page), "Theme").click();
  await expect(at(page, "a")).toHaveText("Harbou");
  expect(await savedIdea(page, "a")).toMatchObject({ text: "Harbou", type: "Theme" });
});

test("the tab opens, closes and resizes the panel", async ({ page }) => {
  const width = async () => Math.round((await panel(page).boundingBox())!.width);
  await sketchTab(page).click();
  expect(await width()).toBe(380);
  await pull(page, sketchTab(page), { x: -60, y: 0 });
  expect(await width()).toBe(440);
  await pull(page, sketchTab(page), { x: -600, y: 0 });
  expect(await width()).toBe(620);
  await sketchTab(page).press("ArrowRight");
  expect(await width()).toBe(600);
  await sketchTab(page).click();
  await expect(panel(page)).toHaveCount(0);
  await sketchTab(page).press("Enter");
  expect(await width()).toBe(380);
  await pull(page, sketchTab(page), { x: 370, y: 0 });
  await expect(panel(page)).toHaveCount(0);
});

test("the pen and the marker draw in the look's inks, here and on the card", async ({ page }) => {
  await at(page, "a").click();
  await button(panel(page), "Ink 2").click();
  await draw(page, [0.2, 0.5], [0.8, 0.5]);
  expect(await inkAt(pad(page), 310, 260)).toEqual([170, 51, 51, 255]);
  const thumb = at(page, "a").locator("canvas");
  expect((await inkAt(thumb, 62, 52))[3]).toBeGreaterThan(0);
  await button(panel(page), "Marker").click();
  await draw(page, [0.2, 0.2], [0.8, 0.2]);
  expect((await inkAt(pad(page), 310, 104))[3]).toBe(102);
  await button(page, "Neon").click();
  expect(await inkAt(pad(page), 310, 260)).toEqual([255, 43, 214, 255]);
  const strokes = new Idea(await savedIdea(page, "a")).sketch.strokes();
  expect(strokes.map(({ k, c, w }) => [k, c, w])).toEqual([
    ["p", 1, 3],
    ["m", 1, 14],
  ]);
});

test("a pencil draws wider with more pressure", async ({ page }) => {
  await at(page, "a").click();
  const { x, y } = (await pad(page).boundingBox())!;
  const pencil = await page.context().newCDPSession(page);
  const send = (type: "mousePressed" | "mouseMoved" | "mouseReleased", by: number) =>
    pencil.send("Input.dispatchMouseEvent", {
      type,
      x: x + 50 + by,
      y: y + 50,
      button: "left",
      buttons: type === "mouseReleased" ? 0 : 1,
      clickCount: 1,
      pointerType: "pen",
      force: 0.9,
    });
  await send("mousePressed", 0);
  await send("mouseMoved", 60);
  await send("mouseReleased", 60);
  await expect(at(page, "a").locator("canvas")).toBeVisible();
  const [stroke] = new Idea(await savedIdea(page, "a")).sketch.strokes();
  expect(stroke.w).toBe(4.5);
});

test("the eraser takes away only what it touches, and a colour goes back to the pen", async ({
  page,
}) => {
  await at(page, "a").click();
  await draw(page, [0.2, 0.5], [0.8, 0.5]);
  await button(panel(page), "Eraser").click();
  await draw(page, [0.5, 0.3], [0.5, 0.7]);
  expect((await inkAt(pad(page), 310, 260))[3]).toBe(0);
  expect((await inkAt(pad(page), 200, 260))[3]).toBe(255);
  await button(panel(page), "Ink 3").click();
  await expect(button(panel(page), "Pen")).toHaveAttribute("aria-pressed", "true");
});

test("the last stroke can be taken back, and Clear asks first", async ({ page }) => {
  await at(page, "c").click();
  await draw(page, [0.2, 0.5], [0.8, 0.5]);
  await button(panel(page), "Undo the last stroke").click();
  await expect.poll(async () => (await inkAt(pad(page), 310, 260))[3]).toBe(0);
  expect((await inkAt(pad(page), 150, 100))[3]).toBe(255);
  await button(panel(page), "Clear").click();
  expect((await inkAt(pad(page), 150, 100))[3]).toBe(255);
  await button(panel(page), "Sure?").click();
  expect(await savedIdea(page, "c")).toMatchObject({ ink: "", text: "Idea c" });
});

test("a full sketch says so, and keeps what was drawn", async ({ page }) => {
  const dots = (length: number) => "p0:u:0.0/".repeat(length / 9).slice(0, -1);
  const ink = dots(INK_LIMIT);
  await open(page, { ...story, ideas: [idea("a", 30, 40, { ink })] });
  await at(page, "a").click();
  await expect(panel(page)).toContainText("Nearly full.");
  await draw(page, [0.2, 0.5], [0.8, 0.5]);
  await expect(panel(page)).toContainText("This sketch is full.");
  expect((await inkAt(pad(page), 310, 260))[3]).toBe(0);
  await button(panel(page), "Undo the last stroke").click();
  await expect(panel(page)).not.toContainText("This sketch is full.");
  expect((await savedIdea(page, "a")).ink).toBe(ink.slice(0, ink.lastIndexOf("/")));
});

test("Delete asks first, and Undo brings the idea back", async ({ page }) => {
  await apart(page);
  await at(page, "a").click();
  await button(panel(page), "Delete").click();
  await expect(at(page, "a")).toBeVisible();
  await button(panel(page), "Sure?").click();
  await expect(at(page, "a")).toHaveCount(0);
  await undo(page);
  await expect(at(page, "a")).toBeVisible();
});

test("Help explains the view", async ({ page }) => {
  await button(page, "? Help").click();
  await expect(view(page)).toContainText("press Enter to make a card");
  await button(page, "? Help").click();
  await expect(view(page)).not.toContainText("press Enter to make a card");
});

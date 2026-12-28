import { expect, test, type Locator, type Page } from "@playwright/test";
import type { CardTag, StoryState } from "../src/model/types.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory, fullStory } from "../src/testing/stories.ts";
import { chapterTab, exported, importStory } from "./helpers.ts";

const link = (note: string, intensity?: number): CardTag => ({
  id: `l${note}`,
  type: "Thread",
  role: "auto",
  note,
  ...(intensity && { intensity }),
});
const scene = (id: string, chapterId: string, tags: CardTag[] = [], rest = {}) =>
  card({ id, chapterId, act: 1, title: `Scene ${id}`, tags, ...rest });

const story: StoryState = {
  ...emptyStory,
  chapters: ["One", "Two"].map((title) => ({ id: title.toLowerCase(), title })),
  threads: ["Tide", "Unused", "Letter"],
  // The file lists chapter Two first, and the story starts with One.
  cards: [
    scene("c", "two", [link("Tide", 2), link("Letter", 4)], { draft: "<p>Waves</p>" }),
    scene("d", "two", [link("Tide", 5)]),
    scene("a", "one", [link("Tide", 1), link("Letter")]),
    scene("b", "one", [link("Tide")]),
    scene("e", "two", [], { act: null }),
  ],
};

/** Changes less than 700 ms apart are undone together. */
const apart = (page: Page) => page.waitForTimeout(750);

const button = (within: Page | Locator, name: string | RegExp) =>
  within.getByRole("button", typeof name === "string" ? { name, exact: true } : { name });
const view = (page: Page) => page.getByRole("main").getByRole("region", { name: "Staves" });
const stave = (page: Page, thread: string) => view(page).locator(`[data-stave="${thread}"]`);
const note = (page: Page, thread: string, id: string) =>
  stave(page, thread).locator(`[data-scene="${id}"]`);
const notes = (page: Page) => view(page).locator("[data-scene]");
const chosen = (page: Page) => view(page).locator('[data-scene][aria-pressed="true"]');
const menu = (page: Page) => page.getByRole("list", { name: "Note menu" });
const tip = (page: Page) => view(page).getByRole("tooltip");
const energy = (page: Page) => view(page).locator("[data-energy]");
const playhead = (page: Page) => view(page).locator("[data-playhead]");
const editor = (page: Page) => page.getByRole("region", { name: "Edit scene" });
const undo = (page: Page) => button(page, /Undo/).click();

const middleOf = async (at: Locator) => {
  const { x, y, width, height } = (await at.boundingBox())!;
  return { x: x + width / 2, y: y + height / 2 };
};
/** A step of intensity is 4 pixels. */
async function drag(page: Page, at: Locator, by: number) {
  const { x, y } = await middleOf(at);
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + by, { steps: 4 });
  await page.mouse.up();
}

interface HeardTone {
  wave?: string;
  frequency?: number;
  start: number;
  end: number;
}

declare global {
  interface Window {
    heard: HeardTone[];
    contexts: AudioContext[];
    outputs: GainNode[];
  }
}

/** Keeps what the page plays, because a test can't listen. */
const listen = () => {
  window.heard = [];
  window.contexts = [];
  window.outputs = [];
  window.GainNode = class extends GainNode {
    override connect(to: AudioNode | AudioParam): AudioNode {
      if (to instanceof AudioDestinationNode) window.outputs.push(this);
      if (to instanceof AudioNode) return super.connect(to);
      super.connect(to);
      return this;
    }
  };
  window.AudioContext = class extends AudioContext {
    constructor() {
      super();
      window.contexts.push(this);
    }
    /** Without a sound card, a browser's own audio clock can stand still. */
    override get currentTime() {
      return performance.now() / 1000;
    }
  };
  window.OscillatorNode = class extends OscillatorNode {
    private readonly tone: HeardTone;
    constructor(audio: BaseAudioContext, options: OscillatorOptions = {}) {
      super(audio, options);
      this.tone = { wave: options.type, frequency: options.frequency, start: 0, end: 0 };
      window.heard.push(this.tone);
    }
    override start(at = 0) {
      this.tone.start = at;
      super.start(at);
    }
    override stop(at = 0) {
      this.tone.end = at;
      super.stop(at);
    }
  };
};

/** What was played since the last time: its sound, its semitones above middle C, and when. */
const heard = (page: Page) =>
  page.evaluate(() => {
    const tones = window.heard.splice(0);
    const first = Math.min(...tones.map((t) => t.start));
    return tones.map((t) => [
      t.wave,
      Math.round(Math.log2((t.frequency ?? 0) / 261.63) * 12),
      Math.round((t.start - first) * 1000),
    ]);
  });
/** How loud each thread is, in the music that was started last. */
const loudness = (page: Page) =>
  page.evaluate(() =>
    window.outputs.filter((o) => o.context === window.contexts.at(-1)).map((o) => o.gain.value),
  );
const isQuiet = (page: Page) =>
  page.evaluate(() => window.contexts.every((audio) => audio.state === "closed"));

async function open(page: Page, opened: StoryState) {
  await importStory(page, "story.md", cardsToMarkdown(opened));
  await button(page, "Staves").click();
}

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.addInitScript(listen);
  await page.goto("");
  await open(page, story);
});

test.afterEach(() => expect(errors).toEqual([]));

test("each thread with scenes is a stave, in story order, with chapters between bars", async ({
  page,
}) => {
  await expect(view(page).locator("[data-stave]")).toHaveCount(2);
  const names = await stave(page, "Tide")
    .locator("[data-scene]")
    .evaluateAll((all) => all.map((n) => n.getAttribute("aria-label")));
  expect(names).toEqual([
    "Scene a, Tide, Start, intensity 1",
    "Scene b, Tide, Step, intensity not set",
    "Scene c, Tide, Step, intensity 2",
    "Scene d, Tide, End, intensity 5",
  ]);
  await expect(view(page).locator("[data-bar]")).toHaveCount(1);
  const [low, middle, high] = await Promise.all(
    ["a", "b", "d"].map(async (id) => (await middleOf(note(page, "Tide", id))).y),
  );
  expect([low - middle, middle - high]).toEqual([16, 16]);
  const kinds = await stave(page, "Tide")
    .locator("[data-kind]")
    .evaluateAll((all) => all.map((n) => n.getAttribute("data-kind")));
  expect(kinds).toEqual(["first", "step", "step", "last"]);
});

test("long names and chapter titles end in dots, and don't run into each other", async ({
  page,
}) => {
  const thread = "WWWWWWWWWWWWWWWWWWWWWWWWW";
  await open(page, {
    ...story,
    chapters: ["one", "two"].map((id) => ({ id, title: `A long title for chapter ${id}` })),
    threads: [thread],
    cards: ["one", "two"].map((id) => scene(id, id, [link(thread)])),
  });
  const labels = view(page).locator("foreignObject > div");
  await expect(labels).toHaveCount(3);
  for (const label of await labels.all())
    expect(await label.evaluate((el) => el.scrollWidth > el.clientWidth)).toBe(true);
  const boxes = await labels.evaluateAll((all) => all.map((el) => el.getBoundingClientRect()));
  const drawing = (await view(page).locator("svg").boundingBox())!;
  expect(boxes[1].left).toBeGreaterThanOrEqual(boxes[0].right);
  expect(boxes[2].left).toBeGreaterThanOrEqual(drawing.x);
  await expect(labels.first()).toHaveAttribute("title", "A long title for chapter one");
});

test("without threads it says how to get one", async ({ page }) => {
  await open(page, { ...story, threads: [], cards: [scene("a", "one")] });
  await expect(
    view(page).getByText("No threads yet — add a thread to a scene to see it here."),
  ).toBeVisible();
});

test("a note is dragged in half steps, never beyond the stave, and one Undo reverts it", async ({
  page,
}) => {
  const b = note(page, "Tide", "b");
  await drag(page, b, -3);
  await expect(b).toHaveAccessibleName(/intensity not set/);
  await drag(page, b, -4);
  await expect(b).toHaveAccessibleName(/intensity 3.5/);
  await apart(page);
  await drag(page, b, 300);
  await expect(b).toHaveAccessibleName(/intensity 1$/);
  await expect(note(page, "Tide", "a")).toHaveAccessibleName(/intensity 1$/);
  await undo(page);
  await expect(b).toHaveAccessibleName(/intensity 3.5/);
  await button(page, /Redo/).click();
  await expect(b).toHaveAccessibleName(/intensity 1$/);
});

test("dragging a note doesn't choose it", async ({ page }) => {
  await note(page, "Letter", "a").click();
  await drag(page, note(page, "Tide", "b"), -20);
  await expect(chosen(page)).toHaveCount(1);
  await expect(note(page, "Letter", "a")).toHaveAttribute("aria-pressed", "true");
});

test("the keys move a note up and down, or every chosen note", async ({ page }) => {
  const [a, b, d] = ["a", "b", "d"].map((id) => note(page, "Tide", id));
  await b.focus();
  await page.keyboard.press("ArrowUp");
  await expect(b).toHaveAccessibleName(/intensity 3.5/);
  await a.click();
  await d.click({ modifiers: ["ControlOrMeta"] });
  await page.keyboard.press("ArrowUp");
  await expect(a).toHaveAccessibleName(/intensity 1.5/);
  await expect(d).toHaveAccessibleName(/intensity 5/);
  await b.focus();
  await page.keyboard.press("ArrowDown");
  await expect(b).toHaveAccessibleName(/intensity 3$/);
  await expect(a).toHaveAccessibleName(/intensity 1.5/);
});

test("the overall energy follows every change", async ({ page }) => {
  const heights = async () => {
    const points = (await energy(page).getAttribute("points"))!;
    return points.split(" ").map((p) => Number(p.split(",")[1]));
  };
  // The sums are 4, 3, 6, 5 and 0, and the strip is 70 pixels high, down to 288.
  const at = (sums: number[]) => sums.map((sum) => 288 - (sum / Math.max(...sums)) * 70);
  expect(await heights()).toEqual(at([4, 3, 6, 5, 0]));
  await note(page, "Tide", "c").focus();
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("ArrowUp");
  expect(await heights()).toEqual(at([4, 3, 7, 5, 0]));
});

test("a note's details show on hover, and while it has the keyboard focus", async ({ page }) => {
  await note(page, "Letter", "c").hover();
  await expect(tip(page)).toContainText("Scene c");
  await expect(tip(page)).toContainText("Two · Scenes");
  await expect(tip(page)).toContainText("Letter · End · intensity 4");
  await expect(tip(page)).toContainText("Also: Tide");
  await page.mouse.move(2, 2);
  await expect(tip(page)).toBeHidden();
  await note(page, "Tide", "b").focus();
  await expect(tip(page)).toContainText("Tide · Step · intensity not set");
  await expect(tip(page)).not.toContainText("Also");
});

test("notes are chosen one at a time, also with Shift, and let go", async ({ page }) => {
  await note(page, "Tide", "a").click();
  await note(page, "Tide", "d").click({ modifiers: ["Shift"] });
  await note(page, "Letter", "a").click({ modifiers: ["ControlOrMeta"] });
  await expect(chosen(page)).toHaveCount(3);
  await note(page, "Tide", "d").click({ modifiers: ["Shift"] });
  await expect(chosen(page)).toHaveCount(2);
  await page.keyboard.press("Escape");
  await expect(chosen(page)).toHaveCount(0);
  await note(page, "Tide", "a").click();
  await note(page, "Tide", "b").click();
  await expect(chosen(page)).toHaveCount(1);
  await view(page)
    .locator("svg")
    .click({ position: { x: 20, y: 20 } });
  await expect(chosen(page)).toHaveCount(0);
  await note(page, "Tide", "a").focus();
  await page.keyboard.press("Space");
  await expect(chosen(page)).toHaveCount(1);
});

test("a scene opens on a double click, from the menu and with Return", async ({ page }) => {
  const title = editor(page).getByLabel("Scene title");
  await note(page, "Tide", "b").dblclick();
  await expect(title).toHaveValue("Scene b");
  await button(editor(page), "Close this panel").click();
  await note(page, "Letter", "c").click({ button: "right" });
  await button(menu(page), "Open").click();
  await expect(title).toHaveValue("Scene c");
  await button(editor(page), "Close this panel").click();
  await note(page, "Tide", "a").focus();
  await page.keyboard.press("Enter");
  await expect(title).toHaveValue("Scene a");
});

test("Delete takes scenes out of their threads, and first and last settle again", async ({
  page,
}) => {
  await apart(page);
  await note(page, "Tide", "a").click();
  await note(page, "Tide", "d").click({ modifiers: ["Shift"] });
  await page.keyboard.press("Delete");
  await expect(notes(page)).toHaveCount(4);
  await expect(note(page, "Tide", "b")).toHaveAccessibleName(/Start/);
  await expect(note(page, "Tide", "c")).toHaveAccessibleName(/End/);
  await expect(note(page, "Letter", "a")).toBeVisible();
  const { md } = await exported(page);
  for (const id of ["a", "d"]) expect(md).toContain(`Scene ${id}`);
  await undo(page);
  await expect(notes(page)).toHaveCount(6);
});

test("the menu removes the chosen notes on a second click", async ({ page }) => {
  await note(page, "Tide", "a").click();
  await note(page, "Letter", "a").click({ modifiers: ["Shift"] });
  await note(page, "Tide", "a").click({ button: "right" });
  await expect(button(menu(page), "Open")).toBeHidden();
  await button(menu(page), "Remove 2 notes from their threads").click();
  await expect(notes(page)).toHaveCount(6);
  await button(menu(page), "Click again to confirm").click();
  await expect(notes(page)).toHaveCount(4);
  await note(page, "Tide", "b").click({ button: "right" });
  await button(menu(page), "Remove from thread").click();
  await button(menu(page), "Click again to confirm").click();
  await expect(notes(page)).toHaveCount(3);
});

test("closing the menu gives the keyboard back to the note", async ({ page }) => {
  const b = note(page, "Tide", "b");
  await b.click({ button: "right" });
  await expect(button(menu(page), "Open")).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu(page)).toBeHidden();
  await expect(b).toBeFocused();
  await expect(chosen(page)).toHaveCount(1);
  await page.keyboard.press("ArrowUp");
  await expect(b).toHaveAccessibleName(/intensity 3.5/);
});

test("a finger that is held on a note opens its menu", async ({ page }) => {
  const at = note(page, "Tide", "b");
  const { x, y } = await middleOf(at);
  const touch = { pointerType: "touch", pointerId: 9, clientX: x, clientY: y, button: 0 };
  // A made-up finger can't be captured.
  await at.evaluate((el) => Object.assign(el, { setPointerCapture: () => {} }));
  await at.dispatchEvent("pointerdown", touch);
  await expect(button(menu(page), "Remove from thread")).toBeVisible();
  await at.dispatchEvent("pointermove", { ...touch, clientY: y - 30 });
  await at.dispatchEvent("pointerup", touch);
  await expect(at).toHaveAccessibleName(/intensity not set/);
  await expect(menu(page)).toBeVisible();
});

test("Play sounds each scene on its beat, with a line that moves along", async ({ page }) => {
  await button(view(page), "Play").click();
  await expect(button(view(page), "Stop")).toBeVisible();
  const from = Number(await playhead(page).getAttribute("x1"));
  await expect
    .poll(async () => Number(await playhead(page).getAttribute("x1")))
    .toBeGreaterThan(from);
  expect(await heard(page)).toEqual([
    ["triangle", 0, 0],
    ["triangle", 7, 600],
    ["triangle", 4, 1200],
    ["triangle", 14, 1800],
    ["sine", 7, 0],
    ["sine", 11, 1200],
  ]);
  expect(await isQuiet(page)).toBe(false);
  await button(view(page), "Stop").click();
  await expect(playhead(page)).toHaveCount(0);
  await expect.poll(() => isQuiet(page)).toBe(true);
});

test("it goes quiet at the end, and when the view is left", async ({ page }) => {
  await view(page).getByRole("slider").fill("180");
  await button(view(page), "Play").click();
  await expect(button(view(page), "Play")).toBeVisible({ timeout: 8000 });
  await expect.poll(() => isQuiet(page)).toBe(true);
  await button(view(page), "Play").click();
  await expect(playhead(page)).toHaveCount(1);
  await button(page, "Threads").click();
  await expect.poll(() => isQuiet(page)).toBe(true);
});

test("the scale and the tempo change what is played, and start over each time", async ({
  page,
}) => {
  const tempo = view(page).getByRole("slider", { name: /^Tempo/ });
  await expect(tempo).toHaveValue("100");
  await expect(button(view(page), "Major")).toHaveAttribute("aria-pressed", "true");
  await note(page, "Tide", "b").focus();
  await button(view(page), "Minor").click();
  await tempo.fill("60");
  await button(view(page), "Play").click();
  const tones = await heard(page);
  expect(tones.map((t) => t[1])).toEqual([0, 7, 3, 14, 7, 10]);
  expect(tones.map((t) => t[2])).toEqual([0, 1000, 2000, 3000, 0, 2000]);
  await button(page, "Threads").click();
  await button(page, "Staves").click();
  await expect(tempo).toHaveValue("100");
  await expect(button(view(page), "Major")).toHaveAttribute("aria-pressed", "true");
});

test("a muted thread is silent and faded until it is back", async ({ page }) => {
  const tide = button(view(page), "Mute Tide");
  await tide.click();
  await expect(tide).toHaveAttribute("aria-pressed", "true");
  await expect(stave(page, "Tide")).toHaveCSS("opacity", "0.3");
  await button(view(page), "Play").click();
  expect(await loudness(page)).toEqual([0, 1]);
  await button(view(page), "Stop").click();
  await tide.click();
  await expect(stave(page, "Tide")).toHaveCSS("opacity", "1");
  await button(view(page), "Play").click();
  expect(await loudness(page)).toEqual([1, 1]);
});

test("a thread can be silenced and brought back while it plays", async ({ page }) => {
  await button(view(page), "Play").click();
  await button(view(page), "Mute Letter").click();
  await expect.poll(() => loudness(page)).toEqual([1, 0]);
  await button(view(page), "Mute Letter").click();
  await expect.poll(() => loudness(page)).toEqual([1, 1]);
  await expect(button(view(page), "Stop")).toBeVisible();
});

test("the music stops for good when other chapters are chosen", async ({ page }) => {
  await button(view(page), "Play").click();
  await chapterTab(page, "Two").click();
  await expect(button(view(page), "Play")).toBeVisible();
  await expect.poll(() => isQuiet(page)).toBe(true);
  await chapterTab(page, "All").click();
  await expect(notes(page)).toHaveCount(6);
  await expect(playhead(page)).toHaveCount(0);
});

test("only the chosen chapters show and play, and keys leave the rest alone", async ({ page }) => {
  await note(page, "Tide", "a").click();
  await note(page, "Tide", "d").click({ modifiers: ["Shift"] });
  await chapterTab(page, "Two").click();
  await expect(notes(page)).toHaveCount(3);
  await button(view(page), "Play").click();
  expect(await heard(page)).toHaveLength(3);
  await page.keyboard.press("Delete");
  await expect(notes(page)).toHaveCount(2);
  await chapterTab(page, "All").click();
  await expect(notes(page)).toHaveCount(5);
  await expect(note(page, "Tide", "a")).toBeVisible();
});

test("only an intensity changes in the file, and it comes back from it", async ({ page }) => {
  await open(page, fullStory);
  // A story that is the same as its file isn't exported without asking.
  await page.getByPlaceholder("Untitled plot").fill("Again");
  const once = (await exported(page)).md;
  const third = stave(page, "The letter").getByRole("button", { name: /^Third/ });
  await third.focus();
  for (let i = 0; i < 3; i++) await page.keyboard.press("ArrowDown");
  const { md } = await exported(page);
  const before = once.split("\n");
  expect(md.split("\n").filter((line) => !before.includes(line))).toEqual([
    "  - Thread | payoff | The letter | 1.5",
  ]);
  await page.reload();
  await importStory(page, "again.md", md);
  await button(page, "Staves").click();
  await expect(third).toHaveAccessibleName(/intensity 1.5/);
});

test("a change is in the autosaved copy", async ({ page }) => {
  await note(page, "Tide", "b").focus();
  await page.keyboard.press("ArrowUp");
  await page.reload();
  await button(page, /Restore/).click();
  await button(page, "Staves").click();
  await expect(view(page).getByRole("button", { name: /^Scene b/ })).toHaveAccessibleName(
    /intensity 3.5/,
  );
});

test("keys in a field change only the field", async ({ page }) => {
  await note(page, "Tide", "b").dblclick();
  const title = editor(page).getByLabel("Scene title");
  await title.click();
  await page.keyboard.press("End");
  for (const key of ["Backspace", "Delete", "ArrowUp"]) await page.keyboard.press(key);
  await expect(title).toHaveValue("Scene ");
  await expect(notes(page)).toHaveCount(6);
  await expect(chosen(page)).toHaveCount(1);
});

test("the scene text panel follows the note that is clicked", async ({ page }) => {
  await button(page, "Scene text").click();
  await note(page, "Tide", "c").click();
  await expect(page.getByRole("complementary", { name: "Scene text" })).toContainText("Waves");
});

test("a tag filter dims the other scenes, and says so", async ({ page }) => {
  const tag = { id: "t", type: "TagLink", tagId: "sea" };
  await open(page, {
    ...story,
    tagLib: [{ id: "sea", name: "Sea", type: "Place", colour: "", aliases: [], extra: [] }],
    cards: story.cards.map((c) => (c.id === "a" ? { ...c, tags: [...c.tags, tag] } : c)),
  });
  await button(page, "Scenes").click();
  await button(page, /^Sea 1/).click();
  await button(page, "Staves").click();
  await expect(page.getByText("Tag filter: scenes tagged Sea (1 of 5)")).toBeVisible();
  await expect(view(page).locator('[data-scene][data-dimmed="true"]')).toHaveCount(4);
});

test("help explains the view", async ({ page }) => {
  const help = view(page).getByText(/^Experimental\. Each thread is a stave/);
  await expect(help).toBeHidden();
  await button(page, "? Help").click();
  await expect(help).toBeVisible();
  await button(page, "? Help").click();
  await expect(help).toBeHidden();
});

test("every control has a name", async ({ page }) => {
  const controls = view(page).locator("button, input, [role=button]");
  await expect(controls).toHaveCount(12);
  for (const control of await controls.all()) await expect(control).toHaveAccessibleName(/\w/);
});

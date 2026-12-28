import { expect, test, type Locator, type Page } from "@playwright/test";
import type { StoryState } from "../src/model/types.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory } from "../src/testing/stories.ts";
import { chapterTab, exported, importStory } from "./helpers.ts";

const story: StoryState = {
  ...emptyStory,
  chapters: [
    { id: "one", title: "One" },
    { id: "two", title: "Two" },
  ],
  tagLib: [{ id: "sea", name: "Sea", type: "Place", colour: "#cfe3f7", aliases: [], extra: [] }],
  cards: [
    card({
      id: "a",
      title: "Alpha",
      chapterId: "one",
      act: 1,
      draft: "<p>One two three.</p><p>Second line</p>",
      stickers: [{ k: "q" }],
      tags: [{ id: "l1", type: "TagLink", tagId: "sea", note: "" }],
    }),
    card({ id: "b", title: "Beta", chapterId: "one", act: 1 }),
    card({ id: "c", title: "Gamma", chapterId: "one", act: null }),
    card({
      id: "d",
      title: "Delta",
      chapterId: "two",
      act: 1,
      draft: "<p>Four words are here</p>",
    }),
  ],
};

const button = (within: Page | Locator, name: string) =>
  within.getByRole("button", { name, exact: true });
const paper = (page: Page) => page.getByRole("textbox", { name: "Scene text" });
const list = (page: Page) => page.getByRole("region", { name: "Scenes", exact: true });
const frame = (page: Page) => page.getByRole("region", { name: "Text", exact: true }).last();
const scene = (page: Page, id: string) => page.locator(`[data-scene="${id}"]`);
const total = (page: Page) => page.getByText(/^Total/);
const order = (page: Page) =>
  page
    .locator("[data-scene]")
    .evaluateAll((all) => all.map((el) => el.getAttribute("data-scene")).join(" "));
/** The page as HTML, without what the editor adds for itself. */
const html = (page: Page) =>
  paper(page).evaluate((el) => {
    const copy = document.createElement("div");
    copy.innerHTML = el.innerHTML;
    for (const br of copy.querySelectorAll("br.ProseMirror-trailingBreak")) br.remove();
    return copy.innerHTML;
  });

const isMac = process.platform === "darwin";
const NEXT_WORD = isMac ? "Alt+Shift+ArrowRight" : "Control+Shift+ArrowRight";
const TEXT_START = isMac ? "Meta+ArrowUp" : "Control+Home";
const TEXT_END = isMac ? "Meta+ArrowDown" : "Control+End";

/** Changes less than 700 ms apart are undone together. */
const apart = (page: Page) => page.waitForTimeout(750);

/** The selection reaches the editor just after the key, as it would for a person. */
async function keys(page: Page, ...all: string[]) {
  for (const key of all) {
    await page.keyboard.press(key);
    await page.waitForTimeout(25);
  }
}
const selectWords = async (page: Page, count: number) => {
  await paper(page).focus();
  await keys(page, TEXT_START, ...Array.from({ length: count }, () => NEXT_WORD));
};

async function paste(page: Page, data: Record<string, string>) {
  await paper(page).evaluate((el, given) => {
    const clipboardData = new DataTransfer();
    for (const [type, text] of Object.entries(given)) clipboardData.setData(type, text);
    el.dispatchEvent(
      new ClipboardEvent("paste", { clipboardData, bubbles: true, cancelable: true }),
    );
  }, data);
}

async function reopen(page: Page) {
  await page.reload();
  await importStory(page, "story.md", cardsToMarkdown(story));
  await button(page, "Text").click();
}

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
  await importStory(page, "story.md", cardsToMarkdown(story));
  await button(page, "Text").click();
});

test.afterEach(() => expect(errors).toEqual([]));

test.describe("The list", () => {
  test("shows every scene under its chapter, and opens the first", async ({ page }) => {
    expect(await order(page)).toBe("a b c d");
    await expect(scene(page, "a").getByLabel("Scene title")).toHaveValue("Alpha");
    await expect(scene(page, "a")).toContainText("5");
    await expect(scene(page, "a").locator("[data-stamp]")).toHaveCount(1);
    await expect(scene(page, "c")).toContainText("unplaced");
    await expect(paper(page)).toHaveText("One two three.Second line");
  });

  test("a click opens a scene, and what is typed stays", async ({ page }) => {
    await scene(page, "b").click();
    await expect(paper(page)).toBeFocused();
    await page.keyboard.type("Hello there");
    await expect(scene(page, "b")).toContainText("2");
    await expect(total(page)).toHaveText("Total 11 words");
    await expect(page.getByText("11 words", { exact: true })).toBeVisible();
    await button(page, "Scenes").click();
    await button(page, "Text").click();
    await expect(paper(page)).toHaveText("Hello there");
    expect((await exported(page)).md).toContain("Hello there");
  });

  test("emptying a scene clears its count", async ({ page }) => {
    await paper(page).focus();
    await keys(page, "ControlOrMeta+a", "Backspace");
    await expect(total(page)).toHaveText("Total 4 words");
    await expect(page.getByText("Write or paste this scene's text here...")).toBeVisible();
  });

  test("a scene is renamed in the list, and above its text", async ({ page }) => {
    await scene(page, "a").getByLabel("Scene title").fill("First");
    await expect(frame(page).getByLabel("Scene title")).toHaveValue("First");
    await frame(page).getByLabel("Scene title").fill("Again");
    await scene(page, "b").click();
    await expect(scene(page, "a")).toContainText("Again");
  });

  test("a new scene goes at the end of its chapter, placed like the one before", async ({
    page,
  }) => {
    await list(page).getByRole("button", { name: "+ Add scene" }).last().click();
    await expect(page.locator("[data-scene]")).toHaveCount(5);
    const added = page.locator("[data-scene]").last();
    await expect(added.getByLabel("Scene title")).toHaveValue("New Card");
    await expect(added).not.toContainText("unplaced");
    await expect(paper(page)).toBeFocused();
    await list(page).getByRole("button", { name: "+ Add scene" }).first().click();
    await expect(page.locator("[data-scene]").nth(3)).toContainText("unplaced");
  });

  test("with no scenes, it says so and offers to add one", async ({ page }) => {
    await importStory(page, "none.md", cardsToMarkdown({ ...story, cards: [] }));
    await expect(page.getByText("No scenes yet.")).toBeVisible();
    await button(page, "+ Add scene").click();
    await page.keyboard.type("Begin");
    await expect(paper(page)).toHaveText("Begin");
  });

  test("a scene is dragged before and after others, also in another chapter", async ({ page }) => {
    const drop = async (id: string, on: string, y: number) =>
      scene(page, id)
        .locator("span")
        .last()
        .dragTo(scene(page, on), { targetPosition: { x: 80, y } });
    await drop("b", "a", 3);
    await expect.poll(() => order(page)).toBe("b a c d");
    const { height } = (await scene(page, "d").boundingBox())!;
    await drop("b", "d", height - 3);
    await expect.poll(() => order(page)).toBe("a c d b");
  });

  test("a placed scene that is dropped next to an unplaced one", async ({ page }) => {
    await scene(page, "b")
      .locator("span")
      .last()
      .dragTo(scene(page, "c"), { targetPosition: { x: 80, y: 3 } });
    await expect(scene(page, "b")).toContainText("unplaced");
  });

  test("double-click opens the scene's details", async ({ page }) => {
    await scene(page, "b").dblclick();
    await expect(page.getByRole("region", { name: "Edit scene" })).toBeVisible();
  });

  test("chapters fold, and stay folded after a reload", async ({ page }) => {
    await list(page)
      .getByRole("button", { name: /^▾ One/ })
      .click();
    expect(await order(page)).toBe("d");
    await expect(list(page).getByRole("button", { name: "▸ One (3)" })).toBeVisible();
    await button(page, "Unfold all").click();
    expect(await order(page)).toBe("a b c d");
    await button(page, "Fold all").click();
    await reopen(page);
    await expect(page.locator("[data-scene]")).toHaveCount(0);
  });

  test("its width is dragged within limits, and remembered", async ({ page }) => {
    const edge = page.getByRole("separator", { name: "Width of the list" });
    const width = async () => Math.round((await list(page).boundingBox())!.width);
    expect(await width()).toBe(300);
    const drag = async (dx: number) => {
      const { x, y } = (await edge.boundingBox())!;
      await page.mouse.move(x + 5, y + 50);
      await page.mouse.down();
      await page.mouse.move(x + 5 + dx, y + 60, { steps: 3 });
      await page.mouse.up();
    };
    await drag(80);
    expect(await width()).toBe(380);
    await page.reload();
    await button(page, "Text").click();
    expect(await width()).toBe(380);
    await drag(-370);
    expect(await width()).toBe(180);
    await edge.focus();
    await page.keyboard.press("ArrowRight");
    expect(await width()).toBe(200);
  });

  test("the chosen chapter limits the list and the total", async ({ page }) => {
    await chapterTab(page, "Two").click();
    expect(await order(page)).toBe("d");
    await expect(total(page)).toHaveText("Total 4 words");
    await expect(paper(page)).toHaveText("Four words are here");
  });

  test("a tag filter fades the others, which still open", async ({ page }) => {
    await button(page, "Scenes").click();
    await page.getByRole("button", { name: /Sea/ }).first().click();
    await button(page, "Text").click();
    await expect(scene(page, "b")).toHaveCSS("opacity", "0.3");
    await expect(scene(page, "a")).toHaveCSS("opacity", "1");
    await scene(page, "d").click();
    await expect(paper(page)).toHaveText("Four words are here");
  });

  test("the keyboard alone opens a scene", async ({ page }) => {
    await button(page, "Select Beta").press("Enter");
    await expect(paper(page)).toBeFocused();
    await expect(frame(page).getByLabel("Scene title")).toHaveValue("Beta");
  });
});

test.describe("The page", () => {
  test("bold, italic and underline, by button and by key", async ({ page }) => {
    for (const [name, key, tag] of [
      ["B", "b", "strong"],
      ["I", "i", "em"],
      ["U", "u", "u"],
    ]) {
      await selectWords(page, 1);
      await button(frame(page), name).click();
      await expect(paper(page).locator(tag)).toHaveText(/^One/);
      await keys(page, `ControlOrMeta+${key}`);
      await expect(paper(page).locator(tag)).toHaveCount(0);
    }
  });

  test("lists, with Tab to move items in and out", async ({ page }) => {
    await paper(page).focus();
    await keys(page, "ControlOrMeta+a");
    await button(frame(page), "Bulleted list").click();
    await expect(paper(page).locator("ul > li")).toHaveCount(2);
    await keys(page, TEXT_END, "Tab");
    await expect(paper(page).locator("ul ul > li")).toHaveText("Second line");
    await keys(page, "Shift+Tab");
    await expect(paper(page).locator("ul ul")).toHaveCount(0);
    await button(frame(page), "Numbered list").click();
    await expect(paper(page).locator("ol > li")).toHaveCount(2);
    await keys(page, "ControlOrMeta+a");
    await button(frame(page), "Numbered list").click();
    await expect(paper(page).locator("li")).toHaveCount(0);
    await expect(paper(page)).toBeFocused();
  });

  test("a line that Backspace takes out of its item stays apart from the one above", async ({
    page,
  }) => {
    await paper(page).focus();
    await keys(page, "ControlOrMeta+a");
    await button(frame(page), "Bulleted list").click();
    await keys(page, TEXT_END, ...Array.from({ length: 11 }, () => "ArrowLeft"), "Backspace");
    const { md } = await exported(page);
    expect(md).toContain("three.");
    expect(md).not.toContain("three.Second");
    await expect(total(page)).toHaveText("Total 9 words");
  });

  test("Tab leaves the page when it isn't in a list", async ({ page }) => {
    await paper(page).focus();
    await keys(page, "Tab");
    await expect(paper(page)).not.toBeFocused();
    expect(await html(page)).toBe("<p>One two three.</p><p>Second line</p>");
  });

  test("colours, from the strip and from the Colours window", async ({ page }) => {
    await selectWords(page, 1);
    await frame(page)
      .getByTitle(/colours/i)
      .last()
      .click();
    await button(frame(page), "Red").click();
    await expect(paper(page).locator("span[style*=color]")).toHaveText(/^One/);
    await button(frame(page), "Default").click();
    await expect(paper(page).locator("span[style*=color]")).toHaveCount(0);
    await page.reload();
    await button(page, "Text").click();
    await expect(button(frame(page), "Red")).toBeVisible();
    await button(frame(page), "Text colour").click();
    const colours = page.getByRole("region", { name: "Colours", exact: true });
    await expect(button(colours, "Text")).toHaveAttribute("aria-pressed", "true");
  });

  test("Clear takes the formatting off and leaves the words", async ({ page }) => {
    await selectWords(page, 2);
    await button(frame(page), "B").click();
    await button(frame(page), "I").click();
    await button(frame(page), "Clear").click();
    expect(await html(page)).toBe("<p>One two three.</p><p>Second line</p>");
  });

  test("smart quotes, dashes and dots, until they are turned off", async ({ page }) => {
    await scene(page, "b").click();
    const typed = `"It's -- well..." 1. x`;
    await page.keyboard.type(typed);
    await expect(paper(page)).toHaveText("“It’s — well…” 1. x");
    await button(frame(page), "Smart quotes").click();
    await reopen(page);
    await scene(page, "c").click();
    await page.keyboard.type(typed);
    await expect(paper(page)).toHaveText(typed);
  });

  test("pasted text keeps its formatting, and nothing harmful", async ({ page }) => {
    await scene(page, "b").click();
    await paste(page, {
      "text/html":
        '<h1>Head</h1><p style="font-family:Arial;background:yellow">a <b>b</b> <i>c</i></p><ul><li>d</li></ul><img src=x onerror="window.hurt=1"><script>window.hurt=1</script>',
    });
    await expect(paper(page).locator("p").first().locator("strong")).toHaveText("Head");
    await expect(paper(page).locator("li")).toHaveText("d");
    expect(await html(page)).not.toMatch(/Arial|yellow|img|script/);
    expect(await page.evaluate(() => "hurt" in window)).toBe(false);
  });

  test("plain text is pasted as paragraphs", async ({ page }) => {
    await scene(page, "b").click();
    await paste(page, { "text/plain": "a <b>\nb" });
    await expect(paper(page)).toContainText("a <b>");
    expect((await exported(page)).md).toContain("a &lt;b&gt;");
  });

  test("selected words are counted", async ({ page }) => {
    await selectWords(page, 2);
    await expect(page.getByText("2 selected")).toBeVisible();
    await keys(page, "ArrowRight");
    await expect(page.getByText(/ selected$/)).toHaveCount(0);
  });

  test("undo in the page, and the story's own Undo, which leaves the cursor alone", async ({
    page,
  }) => {
    await paper(page).focus();
    await keys(page, TEXT_END);
    await page.keyboard.type(" more");
    await keys(page, "ControlOrMeta+z");
    await expect(paper(page)).toHaveText("One two three.Second line");
    await apart(page);
    await page.keyboard.type("!");
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(paper(page)).toHaveText("One two three.Second line");
    await button(frame(page), "Clear").click();
    await expect(paper(page)).toBeFocused();
    await page.keyboard.type("?");
    await expect(paper(page)).toHaveText("One two three.Second line?");
  });

  test("Home goes to the start of the line after a click", async ({ page }) => {
    await paper(page).getByText("Second line").click();
    await keys(page, "Home");
    await page.keyboard.type("X");
    await expect(paper(page)).toHaveText("One two three.XSecond line");
  });

  test("every kind of formatting comes back from the file", async ({ page }) => {
    const draft =
      '<p><b>b</b> <i>i</i> <u>u</u> <span style="color:#c0392b">c</span></p><ul><li>x<ol><li>y</li></ol></li></ul><p><br></p><p>end</p>';
    const [a, ...others] = story.cards;
    const md = cardsToMarkdown({ ...story, cards: [{ ...a, draft }, ...others] });
    await importStory(page, "all.md", md);
    await button(page, "Text").click();
    await paper(page).focus();
    await page.keyboard.type("z");
    const before = await html(page);
    expect(before).toContain("<ol><li><p>y</p></li></ol>");
    await importStory(page, "again.md", (await exported(page)).md);
    await button(page, "Text").click();
    expect(await html(page)).toBe(before);
  });

  test("a long scene takes typing without delay", async ({ page }) => {
    const draft = Array(200)
      .fill(`<p>${"word ".repeat(50).trim()}</p>`)
      .join("");
    const [a, ...others] = story.cards;
    await importStory(
      page,
      "l.md",
      cardsToMarkdown({ ...story, cards: [{ ...a, draft }, ...others] }),
    );
    await button(page, "Text").click();
    await expect(total(page)).toHaveText("Total 10,004 words");
    await paper(page).focus();
    const start = Date.now();
    await page.keyboard.type("Quite a few letters, typed one by one");
    // Far more than it needs, so that a busy computer doesn't fail this.
    expect(Date.now() - start).toBeLessThan(37 * 100);
  });
});

test.describe("Several scenes", () => {
  const part = (page: Page, title: string) =>
    frame(page).getByRole("article", { name: title, exact: true });
  const text = (page: Page, title: string) =>
    page.getByRole("textbox", { name: `Text of ${title}`, exact: true });

  test("are shown in story order, and each can be written in", async ({ page }) => {
    await scene(page, "d").click();
    await scene(page, "a").click({ modifiers: ["ControlOrMeta"] });
    await expect(frame(page)).toContainText("2 scenes selected");
    await expect(frame(page)).toContainText("9 words");
    await expect(frame(page).getByRole("article")).toHaveText([
      /One two three/,
      /✂ Delta · 4 words/,
    ]);
    await text(page, "Delta").click();
    await keys(page, TEXT_END);
    await page.keyboard.type(" now");
    await text(page, "Alpha").click();
    await keys(page, TEXT_END);
    await page.keyboard.type(" ends");
    await expect(frame(page)).toContainText("11 words");
    const { md } = await exported(page);
    expect(md).toContain("Four words are here now");
    expect(md).toContain("Second line ends");
    await part(page, "Delta").getByLabel("Scene title").fill("Last");
    await expect(scene(page, "d")).toContainText("Last");
  });

  test("Shift+click opens all from one to another, and a click goes back to one", async ({
    page,
  }) => {
    await scene(page, "a").click();
    await scene(page, "c").click({ modifiers: ["Shift"] });
    await expect(frame(page).getByRole("article")).toHaveCount(3);
    await scene(page, "b").click();
    await expect(paper(page)).toHaveCount(1);
    await expect(frame(page).getByRole("article")).toHaveCount(0);
  });

  test("share a toolbar, which works on the one in use", async ({ page }) => {
    await scene(page, "d").click({ modifiers: ["ControlOrMeta"] });
    await text(page, "Delta").focus();
    await keys(page, "ControlOrMeta+a");
    await button(frame(page), "B").click();
    await expect(text(page, "Delta").locator("strong")).toHaveText("Four words are here");
    await expect(text(page, "Alpha").locator("strong")).toHaveCount(0);
    await button(frame(page), "Smart quotes").click();
    await text(page, "Alpha").focus();
    await keys(page, TEXT_START);
    await page.keyboard.type('"');
    await expect(text(page, "Alpha")).toHaveText(/^"One/);
  });

  test("take notes and tags, each on the scene in use", async ({ page }) => {
    await scene(page, "d").click({ modifiers: ["ControlOrMeta"] });
    await text(page, "Delta").focus();
    await keys(page, TEXT_START, NEXT_WORD);
    await button(page, "+ Add note").click();
    await button(page, "Note").click();
    await page.keyboard.type("Which?");
    const notes = page.getByRole("region", { name: "Notes on this text" });
    await expect(notes).toContainText("Notes for: Delta");
    await expect(notes.getByRole("article", { name: "Note 1" })).toContainText("Four");
    await button(page, "+ Add note").click();
    await button(page, "Tag note").click();
    await page.keyboard.type("Sea");
    await page.keyboard.press("Enter");
    await expect(notes.getByRole("article", { name: "Tag Sea" })).toBeVisible();
    await text(page, "Alpha").click();
    await expect(notes).toContainText("Notes for: Alpha");
    await expect(notes.getByRole("article", { name: "Note 1" })).toHaveCount(0);
    await text(page, "Alpha").focus();
    await keys(page, TEXT_END);
    await page.keyboard.type(" by the sea");
    await button(page, "+ Add note").click();
    await button(page, "Detect tags").click();
    await expect(notes).toContainText("Nothing new found.");
    await text(page, "Delta").locator("[data-passage]").click();
    await expect(notes).toContainText("Notes for: Delta");
    await expect(notes.getByRole("article", { name: "Note 1" })).toHaveAttribute(
      "data-selected",
      "true",
    );
  });
});

test.describe("Import", () => {
  test("pasted text goes into the scenes that its headings name", async ({ page }) => {
    await button(page, "Import text").click();
    const panel = page.getByRole("region", { name: "Import text" });
    await panel
      .getByLabel("Text to import")
      .fill("# ALPHA\nNew one\n\n# beta \nAnd *two*\n\n# Else\nx");
    await expect(panel).toContainText("3 sections found, 2 matched to scenes.");
    await expect(panel).toContainText("Not matched (ignored): Else");
    await apart(page);
    await button(panel, "Import 2 scenes").click();
    await expect(paper(page)).toHaveText("New one");
    await scene(page, "b").click();
    await expect(paper(page)).toHaveText("And two");
    await page.getByRole("button", { name: "Undo" }).click();
    await expect(paper(page)).toHaveText("");
    await scene(page, "a").click();
    await expect(paper(page)).toHaveText("One two three.Second line");
  });

  test("Scrivener sections are matched to scenes, with a warning about their text", async ({
    page,
  }) => {
    await button(page, "Import from Scrivener").click();
    const dialog = page.getByRole("dialog", { name: "Import from Scrivener" });
    await dialog
      .getByLabel("Or paste the compiled text here:")
      .fill("# Alpha\nNew\n\n# Bea ta\nx\n\n# Other\ny");
    await button(dialog, "Read pasted text").click();
    const rows = dialog.getByRole("listitem");
    await expect(rows.nth(0)).toContainText("Matched");
    await expect(rows.nth(1)).toContainText("Check");
    await expect(rows.nth(2)).toContainText("New scene");
    await expect(dialog).toContainText("1 scene already has text");
    await rows.nth(2).getByRole("combobox").selectOption("a");
    await expect(rows.nth(0)).toContainText("New scene");
    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(paper(page)).toHaveText("One two three.Second line");
  });
});

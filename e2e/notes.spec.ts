import { expect, test, type Page } from "@playwright/test";
import type { StoryState } from "../src/model/types.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory } from "../src/testing/stories.ts";
import { link, tag } from "../src/testing/tagStory.ts";
import { exported, importStory } from "./helpers.ts";

const story: StoryState = {
  ...emptyStory,
  chapters: [{ id: "one", title: "One" }],
  threads: ["Tide", "Storm"],
  tagLib: [tag("sea", "Sea", "Ocean"), tag("tom", "Tom", "Cap"), tag("ann", "Ann", "Cap")],
  cards: [
    card({
      id: "a",
      title: "Alpha",
      chapterId: "one",
      act: 1,
      draft: "<p>Tom saw the ocean rise.</p><p>Cap ran home.</p>",
      tags: [{ id: "t1", type: "Thread", role: "setup", note: "Storm", comment: "Dark clouds" }],
    }),
    card({ id: "b", title: "Beta", chapterId: "one", act: 1, draft: "<p>Quiet.</p>" }),
  ],
};

const paper = (page: Page) => page.getByRole("textbox", { name: "Scene text" });
const column = (page: Page) => page.getByRole("region", { name: "Notes on this text" });
const note = (page: Page, number: number) =>
  column(page).getByRole("article", { name: `Note ${number}`, exact: true });
const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click();
const tab = (page: Page, name: string) =>
  column(page)
    .getByRole("group", { name: "Kind of note" })
    .getByRole("button", { name, exact: true })
    .click();
const passages = (page: Page) => paper(page).locator("[data-passage]");

/** Selects words in the text, the way dragging over them does. */
async function select(page: Page, words: string, until = words) {
  await paper(page).focus();
  await paper(page).evaluate(
    (el, [first, last]) => {
      const nodes: Text[] = [];
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      while (walker.nextNode())
        if (walker.currentNode instanceof Text) nodes.push(walker.currentNode);
      const start = nodes.find((n) => n.data.includes(first));
      const end = nodes.find((n) => n.data.includes(last));
      if (!start || !end) throw new Error("These words aren't in one piece of text");
      getSelection()?.setBaseAndExtent(
        start,
        start.data.indexOf(first),
        end,
        end.data.indexOf(last) + last.length,
      );
    },
    [words, until],
  );
  // The editor hears about a new selection just after it is made.
  await page.waitForTimeout(50);
}

async function add(page: Page, kind: string) {
  await press(page, "+ Add note");
  await press(page, kind);
}

async function addNote(page: Page, words: string, text: string) {
  await select(page, words);
  await add(page, "Note");
  await page.keyboard.type(text);
}

/** Changes less than 700 ms apart are undone together. */
const apart = (page: Page) => page.waitForTimeout(750);

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
  await importStory(page, "story.md", cardsToMarkdown(story));
  await press(page, "Text");
});

test.afterEach(() => expect(errors).toEqual([]));

test("a note on some words is numbered, opens the column and is ready to type in", async ({
  page,
}) => {
  await addNote(page, "ocean", "How high?");
  await expect(passages(page)).toHaveText("ocean");
  await expect(passages(page)).toHaveAttribute("data-number", "1");
  await expect(note(page, 1)).toContainText("ocean");
  await expect(note(page, 1).getByRole("textbox")).toHaveText("How high?");
  await expect(page.getByRole("button", { name: "Notes (1)" })).toBeVisible();
});

test("without words of one paragraph, a hint says what to do", async ({ page }) => {
  await paper(page).focus();
  await add(page, "Note");
  await expect(page.getByText("Highlight some text first")).toBeVisible();
  await select(page, "rise", "ran");
  await add(page, "Thread note");
  await expect(page.getByText("Highlight within one paragraph")).toBeVisible();
  await expect(passages(page)).toHaveCount(0);
});

test("numbers follow the order of the text", async ({ page }) => {
  await addNote(page, "home", "Second");
  await addNote(page, "ocean", "First");
  await expect(note(page, 1).getByRole("textbox")).toHaveText("First");
  await expect(note(page, 2).getByRole("textbox")).toHaveText("Second");
  await expect(passages(page).last()).toHaveAttribute("data-number", "2");
});

test("one highlight can be inside another", async ({ page }) => {
  await addNote(page, "saw the ocean", "Outer");
  await select(page, "the");
  await add(page, "Note");
  await expect(paper(page).locator("[data-passage] [data-passage]")).toHaveText("the");
  await note(page, 1).getByRole("button", { name: "Delete this note" }).click();
  await expect(passages(page)).toHaveText("the");
  await expect(paper(page)).toHaveText("Tom saw the ocean rise.Cap ran home.");
});

test("the column stays open or closed after a reload, and so does the filter", async ({ page }) => {
  await expect(column(page)).toBeHidden();
  await press(page, "Notes");
  await tab(page, "Tag");
  await expect(column(page)).toContainText("No tag notes on this scene.");
  await page.reload();
  await importStory(page, "story.md", cardsToMarkdown(story));
  await press(page, "Text");
  await expect(column(page)).toContainText("No tag notes on this scene.");
  await press(page, "Notes");
  await expect(column(page)).toBeHidden();
});

test("a click goes from a highlight to its note, and back", async ({ page }) => {
  const paragraphs = Array.from({ length: 60 }, (_, i) => `<p>Line ${i} of the text</p>`).join("");
  const ids = Array.from({ length: 12 }, (_, i) => `n${i}`);
  const marks = ids.map((id) => `<p><mark data-n="${id}">passage ${id}</mark></p>`).join("");
  const long = {
    ...story,
    cards: [
      card({
        id: "a",
        chapterId: "one",
        act: 1,
        draft: `<p><mark data-n="top">Top</mark></p>${marks}${paragraphs}<p><mark data-n="end">End</mark></p>`,
        critique: ["top", ...ids, "end"].map((id) => ({ id, text: id, thread: "", quote: id })),
      }),
    ],
  };
  await page.reload();
  await importStory(page, "long.md", cardsToMarkdown(long));
  await press(page, "Text");
  await press(page, "Notes (14)");
  await expect(note(page, 14)).not.toBeInViewport();
  await note(page, 14).dispatchEvent("click");
  await expect(passages(page).last()).toBeInViewport();
  await expect(passages(page).last()).toHaveAttribute("data-selected", "true");
  await passages(page).first().dispatchEvent("click");
  await expect(note(page, 1)).toBeInViewport();
  await expect(note(page, 1)).toHaveAttribute("data-selected", "true");
  await expect(note(page, 14)).not.toBeInViewport();
});

test("a note is edited, and Undo takes that back", async ({ page }) => {
  await addNote(page, "ocean", "High");
  await apart(page);
  await page.keyboard.type(" water");
  await apart(page);
  await expect(note(page, 1).getByRole("textbox")).toHaveText("High water");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(note(page, 1).getByRole("textbox")).toHaveText("High");
});

test("deleting a note leaves the words, and Undo brings both back", async ({ page }) => {
  await addNote(page, "ocean", "High");
  await apart(page);
  await note(page, 1).getByRole("button", { name: "Delete this note" }).click();
  await expect(passages(page)).toHaveCount(0);
  await expect(note(page, 1)).toHaveCount(0);
  await expect(paper(page)).toContainText("Tom saw the ocean rise.");
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(passages(page)).toHaveText("ocean");
  await expect(note(page, 1).getByRole("textbox")).toHaveText("High");
});

test("a thread note links the scene to the thread, until it is deleted", async ({ page }) => {
  await select(page, "ocean");
  await add(page, "Thread note");
  await note(page, 1).getByLabel("Thread").selectOption("Tide");
  await expect(passages(page)).toHaveAttribute("style", /--thread/);
  expect((await exported(page)).md).toMatch(/Thread.*Tide/);
  await note(page, 1).getByRole("button", { name: "Delete this note" }).click();
  await tab(page, "Thread");
  await expect(column(page)).toContainText("Storm");
  await expect(column(page)).not.toContainText("Tide");
});

test("a thread that was linked elsewhere gets its passage, with its comment", async ({ page }) => {
  await press(page, "Notes");
  const storm = column(page).getByRole("article", { name: "Thread Storm" });
  await expect(storm).toContainText("No passage marked yet.");
  await storm.getByRole("button", { name: "Mark selected passage" }).click();
  await expect(page.getByText("Highlight some text first")).toBeVisible();
  await select(page, "ocean");
  await storm.getByRole("button", { name: "Mark selected passage" }).click();
  await expect(storm).toHaveCount(0);
  await expect(passages(page)).toHaveAttribute("style", /--thread/);
  await expect(note(page, 1).getByRole("textbox")).toHaveText("Dark clouds");
  await expect(note(page, 1).getByLabel("Thread")).toHaveValue("Storm");
});

test("a tag note finds tags by any of their names, or makes a new one", async ({ page }) => {
  await select(page, "ocean");
  await add(page, "Tag note");
  const composer = column(page).getByRole("region", { name: "Tag this scene" });
  await expect(composer).toContainText("ocean");
  await expect(composer.getByLabel("Tag name")).toBeFocused();
  await page.keyboard.type("oce");
  await expect(composer.getByRole("button", { name: "Sea" })).toBeVisible();
  await expect(composer.getByRole("button", { name: "Tom" })).toHaveCount(0);
  await page.keyboard.type("an");
  await page.keyboard.press("Enter");
  const sea = column(page).getByRole("article", { name: "Tag Sea" });
  await expect(sea).toContainText("ocean");

  await add(page, "Tag note");
  await page.keyboard.type("Harbour");
  await composer.getByLabel("Type of the new tag").fill("Place");
  await page.keyboard.press("Enter");
  await expect(column(page).getByRole("article", { name: "Tag Harbour" })).toContainText("Place");

  await add(page, "Tag note");
  await page.keyboard.press("Escape");
  await expect(composer).toHaveCount(0);
});

test("at most eight tags are offered", async ({ page }) => {
  const tagLib = Array.from({ length: 12 }, (_, i) => tag(`x${i}`, `Name ${i}`));
  await page.reload();
  await importStory(page, "tags.md", cardsToMarkdown({ ...story, tagLib }));
  await press(page, "Text");
  await add(page, "Tag note");
  await page.keyboard.type("name");
  const composer = column(page).getByRole("region", { name: "Tag this scene" });
  await expect(composer.getByRole("button", { name: /^Name/ })).toHaveCount(8);
});

test("notes, passages, threads and tags all come back from the file", async ({ page }) => {
  await addNote(page, "ocean", "High water");
  await note(page, 1).getByRole("button", { name: "+ Thread" }).click();
  await note(page, 1).getByLabel("Thread").selectOption("Tide");
  await select(page, "Tom");
  await add(page, "Tag note");
  await page.keyboard.type("Tom");
  await page.keyboard.press("Enter");
  const tom = column(page).getByRole("article", { name: "Tag Tom" });
  await tom.getByRole("textbox").fill("Is he here?");
  const { md } = await exported(page);
  await page.reload();
  await importStory(page, "again.md", md);
  await press(page, "Text");
  await expect(passages(page)).toHaveText("ocean");
  await expect(note(page, 1).getByRole("textbox")).toHaveText("High water");
  await expect(note(page, 1).getByLabel("Thread")).toHaveValue("Tide");
  await expect(tom.getByRole("textbox")).toHaveText("Is he here?");
});

test("tags named in the text are found and added together", async ({ page }) => {
  await add(page, "Detect tags");
  const found = column(page).getByRole("region", { name: "Tags found in this scene" });
  await expect(found).toContainText("Ocean ×1");
  await expect(found).toContainText("“Cap” ×1 belongs to more than one tag. Not applied.");
  await found.getByRole("checkbox", { name: /Tom/ }).uncheck();
  await found.getByRole("button", { name: "Tag scene with 1" }).click();
  await expect(column(page).getByRole("article", { name: "Tag Sea" })).toBeVisible();
  await expect(column(page).getByRole("article", { name: "Tag Tom" })).toHaveCount(0);
  await page.locator('[data-scene="b"]').click();
  await add(page, "Detect tags");
  await expect(found).toContainText("Nothing new found.");
});

test("a note whose words are gone can get others", async ({ page }) => {
  await addNote(page, "ocean", "High");
  await select(page, "ocean");
  await page.keyboard.press("Backspace");
  await expect(note(page, 1)).toContainText("detached");
  await expect(note(page, 1)).toContainText("Its highlight was removed.");
  await select(page, "home");
  await note(page, 1).getByRole("button", { name: "Re-attach" }).click();
  await expect(passages(page)).toHaveText("home");
  await expect(note(page, 1)).not.toContainText("detached");
  await expect(note(page, 1).locator("q")).toHaveText("home");
});

test("the filter shows one kind of note, and fades the other highlights", async ({ page }) => {
  await addNote(page, "ocean", "High");
  await tab(page, "Thread");
  await expect(note(page, 1)).toHaveCount(0);
  await expect(column(page)).toContainText("Storm");
  await expect(passages(page)).toHaveAttribute("data-dimmed", "true");
  await tab(page, "Text");
  await expect(note(page, 1)).toBeVisible();
  await expect(column(page)).not.toContainText("Storm");
});

test("the tags above the notes limit the tag notes, until Clear filters", async ({ page }) => {
  await page.reload();
  const [first, ...rest] = story.cards;
  const tagged = { ...story, cards: [{ ...first, tags: [link("sea"), link("tom")] }, ...rest] };
  await importStory(page, "tagged.md", cardsToMarkdown(tagged));
  await press(page, "Text");
  await press(page, "Notes (2)");
  const chips = column(page).getByRole("group", { name: "Tags of the notes" });
  await chips.getByRole("button", { name: "Sea" }).click();
  await expect(column(page).getByRole("article")).toHaveCount(1);
  await chips.getByRole("button", { name: "Ann" }).click();
  await chips.getByRole("button", { name: "Sea" }).click();
  await expect(column(page)).toContainText("No notes for the chosen tags on this scene.");
  await press(page, "Clear filters");
  await expect(column(page).getByRole("article")).toHaveCount(2);
});

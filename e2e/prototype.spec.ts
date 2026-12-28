/* The same steps in the prototype and in this app, with the same result. */
import { expect, test, type Locator, type Page } from "@playwright/test";
import { blankIdea } from "../src/model/idea.ts";
import { PASTEL_PALETTE } from "../src/model/palettes.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { fullStory } from "../src/testing/stories.ts";
import {
  PROTOTYPE,
  chapterTab,
  exported,
  importStory,
  withoutIds,
  withoutVersion,
} from "./helpers.ts";

/** The prototype leaves the first paragraph of a scene's text without its tags. */
const withParagraphs = (md: string) =>
  md.replaceAll(/^- draft: (?!<)(.+)$/gm, (_line, text: string) => `- draft: <p>${text}</p>`);

/** Does the steps in both apps and compares the files they export. */
async function compare(page: Page, steps: (page: Page) => Promise<void>) {
  const results: { name: string; md: string }[] = [];
  for (const url of [PROTOTYPE, ""]) {
    await page.goto(url);
    await steps(page);
    const { name, md } = await exported(page);
    results.push({ name, md: withParagraphs(withoutIds(withoutVersion(md))) });
  }
  expect(results[1]).toEqual(results[0]);
  expect(results[1].md.length).toBeGreaterThan(100);
}

async function addChapter(page: Page, name: string) {
  await page.getByTitle("Add chapter").click();
  await page.getByPlaceholder("Chapter title...").fill(name);
  await page.keyboard.press("Enter");
}

test("a new story, untouched", async ({ page }) => {
  await compare(page, async () => {});
});

test("title, chapters and parts", async ({ page }) => {
  await compare(page, async (p) => {
    await p.getByPlaceholder("Untitled plot").fill("A tale: of / two");
    await addChapter(p, "Two");
    await addChapter(p, "Three");
    await chapterTab(p, "Two").click();
    await chapterTab(p, "Three").click({ modifiers: ["Shift"] });
    await p.getByRole("button", { name: "+ Part" }).click();
    await p.getByPlaceholder("Part name...").fill("Ending");
    await p.keyboard.press("Enter");
    await p.getByRole("button", { name: /Clear starter scenes/ }).click();
  });
});

test("undo and redo", async ({ page }) => {
  await compare(page, async (p) => {
    for (const name of ["Two", "Three", "Four"]) {
      await addChapter(p, name);
      // Changes less than 700 ms apart are undone together.
      await p.waitForTimeout(750);
    }
    await p.getByRole("button", { name: /Undo/ }).click();
    await p.getByRole("button", { name: /Undo/ }).click();
    await p.getByRole("button", { name: /Redo/ }).click();
  });
});

test("a full story, opened and changed", async ({ page }) => {
  await compare(page, async (p) => {
    await importStory(p, "full.md", cardsToMarkdown(fullStory));
    await p.getByPlaceholder("Untitled plot").fill("Changed");
  });
});

async function openScenes(p: Page, ...modes: string[]) {
  await importStory(p, "full.md", cardsToMarkdown(fullStory));
  await p.getByRole("button", { name: "Scenes", exact: true }).click();
  for (const mode of modes) await p.getByText(mode, { exact: true }).first().click();
}

/** Drags with the mouse, to just inside the top or the bottom of the target. */
async function dragTo(from: Locator, to: Locator, edge: "top" | "bottom") {
  const height = (await to.boundingBox())!.height;
  const y = edge === "top" ? 3 : height - 3;
  await from.dragTo(to, { targetPosition: { x: 5, y } });
}

test("scenes in the Overview: added, renamed and dragged", async ({ page }) => {
  await compare(page, async (p) => {
    await openScenes(p, "Overview");
    // Unplaced scenes stand elsewhere in the prototype, so scenes are found by their titles.
    const grips = p.getByText("⋮⋮");
    const gripOf = async (title: string) =>
      grips.nth(
        await grips.evaluateAll(
          (all, wanted) =>
            all.findIndex((grip) => grip.parentElement?.querySelector("input")?.value === wanted),
          title,
        ),
      );
    await dragTo(await gripOf("Third"), await gripOf("Loose"), "top");
    await dragTo(await gripOf("Loose"), await gripOf("Zoë arrives"), "top");
    await p.getByText("ch3", { exact: true }).last().click();
    await dragTo(await gripOf("Zoë arrives"), p.getByTitle(/^ch3/).last(), "top");
    await (await gripOf("Loose")).dblclick();
  });
});

test("scene cards: every field, the arrows, threads, tags and new scenes", async ({ page }) => {
  await compare(page, async (p) => {
    await openScenes(p, "Detail", "Cards");
    await p.getByRole("button", { name: "+ New Card" }).click();
    // The second scene has text, so its words can't be typed here (D-12). The third has none.
    await p.locator("input[type=number]").nth(2).fill("450");
    await p.getByPlaceholder("thread name").nth(1).fill("Storm");
    await p.getByRole("button", { name: "+ Add" }).nth(1).click();
    await p.getByPlaceholder("thread name").nth(2).fill("Storm");
    await p.getByRole("button", { name: "+ Add" }).nth(2).click();
    await p.getByPlaceholder("+ tag").nth(1).fill("Brand new");
    await p.keyboard.press("Enter");
    await p.getByPlaceholder("Add tag…").fill("Loose tag");
    await p.keyboard.press("Enter");
    await p
      .getByRole("button", { name: /^(↓|Move this scene later)$/ })
      .first()
      .click();
    await p.locator('[contenteditable="true"]:visible').nth(1).click();
    await p.keyboard.type("A line");
    await p.keyboard.press("Enter");
    await p.keyboard.type("and another");
    await p.locator("select", { hasText: "Placed" }).first().selectOption("Unplaced");
    await dragTo(p.getByText("⠿").last(), p.getByText("No placed scenes yet"), "top");
  });
});

test("the scene list: keys, dragging and the menu", async ({ page }) => {
  await compare(page, async (p) => {
    await openScenes(p, "Detail", "List");
    await p.getByText("Third", { exact: true }).click();
    await p.keyboard.press("ControlOrMeta+ArrowLeft");
    await p.keyboard.press("u");
    const loose = p.getByText("Loose", { exact: true });
    await dragTo(loose, p.getByText("Zoë arrives", { exact: true }), "bottom");
    await loose.click({ button: "right" });
    await p.getByText("Unplace", { exact: true }).click();
    await p.getByText("No such chapter", { exact: true }).click();
    await p.keyboard.press("Delete");
  });
});

test("text: scenes added, renamed and written, and text imported by title", async ({ page }) => {
  await compare(page, async (p) => {
    await importStory(p, "full.md", cardsToMarkdown(fullStory));
    await p.getByRole("button", { name: "Text", exact: true }).click();
    await p.getByRole("button", { name: "+ Add scene" }).first().click();
    await p.getByLabel("Scene title").last().fill("Written here");
    const paper = p.locator('[contenteditable="true"]:visible').first();
    await paper.click();
    await p.keyboard.type(`"A line," she said -- and`);
    await p.keyboard.type(" another...");
    await p.getByRole("button", { name: "Import text" }).click();
    await p.getByPlaceholder("# Scene title").fill("# zoë  ARRIVES\nNew words\n\n# Nobody\nx");
    await p.getByRole("button", { name: "Import 1 scene" }).click();
  });
});

test("wheel: scenes moved along and deleted with the keys", async ({ page }) => {
  await compare(page, async (p) => {
    await importStory(p, "full.md", cardsToMarkdown(fullStory));
    await p.getByRole("button", { name: "Wheel", exact: true }).click();
    const [first, second] = fullStory.cards
      .filter((c) => c.act)
      .map(({ id }) => p.locator(`svg [data-card="${id}"], svg [data-scene="${id}"] > path`));
    await first.click();
    await p.keyboard.press("ControlOrMeta+ArrowRight");
    await second.click();
    await p.keyboard.press("Delete");
  });
});

test("book: chapters and parts dragged, and parts renamed and removed", async ({ page }) => {
  await compare(page, async (p) => {
    for (const name of ["Two", "Three", "Four", "Five"]) await addChapter(p, name);
    await p.getByRole("button", { name: /Clear starter scenes/ }).click();
    await p.getByRole("button", { name: "Book", exact: true }).click();
    const outline = p.locator("[data-card-ch], [data-chapter]");
    const chapter = (title: string) => outline.filter({ hasText: title });
    const newPart = p.getByText("Drop a chapter here to start a new Part");
    await chapter("Two").dragTo(newPart);
    await chapter("Three").dragTo(newPart);
    await chapter("Four").dragTo(chapter("Three"));
    await p.getByText("⋮⋮").last().dragTo(p.getByText("⋮⋮").nth(1));
    await chapter("Five").dragTo(p.getByTitle("Double-click to rename").last());
    await chapter("Four").dragTo(p.getByText("Drop a chapter here to leave it without a Part"));
    await p.getByTitle("Double-click to rename").first().dblclick();
    await p.keyboard.type("Middle");
    await p.keyboard.press("Enter");
    // The chapter bar has a × for each part too. The outline's comes later on the page.
    await p.getByRole("button", { name: "Remove Part 1" }).last().click();
  });
});

test("threads: made, filled, renamed, coloured, resolved, noted and deleted", async ({ page }) => {
  await compare(page, async (p) => {
    await importStory(p, "full.md", cardsToMarkdown(fullStory));
    await p.getByRole("button", { name: "Threads", exact: true }).click();
    await p.getByRole("button", { name: "+ New thread" }).click();
    await p.keyboard.type("Storm");
    await p.keyboard.press("Enter");
    await p.getByText("Storm", { exact: true }).first().dblclick();
    const window = p
      .locator("div, section")
      .filter({ has: p.getByPlaceholder(/^Paste a quote/) })
      .last();
    const scene = p.locator("select").filter({ hasText: "Choose a scene..." });
    for (const title of ["Loose", "Zoë arrives", "Third"]) {
      await scene.selectOption(title);
      await p.getByRole("button", { name: "+ Add scene" }).click();
    }
    await p.getByRole("button", { name: "+ New unplaced card" }).click();
    await p.getByPlaceholder("Card title").fill("Low water");
    await p.keyboard.press("Enter");
    // Third, which is a step. Taking out the Start or the End settles the rest only here.
    await window
      .locator("div, li")
      .filter({ hasText: "Third" })
      .filter({ has: p.getByText("×", { exact: true }) })
      .last()
      .getByText("×", { exact: true })
      .click();
    await window.getByTitle("Teal").click();
    await window.getByRole("checkbox").check();
    await window.getByPlaceholder(/^Paste a quote/).fill("One | two\nthree");
    await p.locator('input[value="Storm"]').fill("Gale");
    await p.keyboard.press("Enter");
    await p.getByText("Tide", { exact: true }).first().dblclick();
    await p.getByRole("button", { name: "Delete this thread" }).click();
    await p.getByRole("button", { name: /^(Click again to confirm|Delete this thread)/ }).click();
  });
});

test("threads: every link cleared", async ({ page }) => {
  await compare(page, async (p) => {
    await importStory(p, "full.md", cardsToMarkdown(fullStory));
    await p.getByRole("button", { name: "Threads", exact: true }).click();
    // Adding a thread gives every thread its row in the file. The prototype does so on opening Threads.
    await p.getByRole("button", { name: "+ New thread" }).click();
    await p.keyboard.type("Storm");
    await p.keyboard.press("Enter");
    await p.getByRole("button", { name: "Clear Threads…" }).click();
    await p.getByRole("button", { name: "Clear links only" }).click();
  });
});

test("tags: made, renamed, typed, coloured, named, merged and deleted", async ({ page }) => {
  await compare(page, async (p) => {
    await importStory(p, "full.md", cardsToMarkdown(fullStory));
    await p.getByRole("button", { name: "Tags", exact: true }).click();
    const add = async (name: string) => {
      await p.getByRole("button", { name: "+ New tag" }).click();
      await p.keyboard.type(name);
      await p.keyboard.press("Enter");
      // The prototype shows the new tag a moment later. A tag can't be merged into itself.
      await expect(p.getByText(name, { exact: true }).first()).toBeVisible();
      await expect(p.getByRole("option", { name, exact: true })).toHaveCount(0);
    };
    await add("Rose garden");
    await p.getByRole("button", { name: "Rename" }).click();
    await p.keyboard.press("ControlOrMeta+a");
    await p.keyboard.type("Garden");
    await p.keyboard.press("Enter");
    await p.getByPlaceholder("none").fill("Place");
    await p.keyboard.press("Enter");
    await p.getByRole("button", { name: /^Colour(?!s)/ }).click();
    await p.locator('input[type="color"]').fill("#123456");
    await p.getByRole("button", { name: "+ alias" }).click();
    await p.keyboard.type("Orchard");
    await p.keyboard.press("Enter");
    await add("Quay");
    await p.locator("select").filter({ hasText: "Merge into" }).selectOption("Harbour");
    // Only here does merging ask for a second click.
    const sure = p.getByRole("button", { name: "Merge into Harbour?" });
    if (await sure.isVisible()) await sure.click();
    await add("Mistake");
    await p.getByRole("button", { name: "Delete", exact: true }).click();
    await p.getByRole("button", { name: "Delete tag from 0 scenes?" }).click();
  });
});

test("tags: scanned, untagged, and references decided", async ({ page }) => {
  await compare(page, async (p) => {
    await importStory(p, "full.md", cardsToMarkdown(fullStory));
    await p.getByRole("button", { name: "Tags", exact: true }).click();
    await p
      .getByRole("button", { name: "Add anchor" })
      .or(p.getByText(/^Anchor:/))
      .first()
      .click();
    await p.getByPlaceholder(/^Name in the text/).fill("Zoë met");
    await p.keyboard.press("Enter");
    await p.getByTitle("Remove this tag from the scene").first().click();
    await p.getByRole("button", { name: "Scan text…" }).click();
    await p.getByRole("checkbox", { name: /Tom/ }).uncheck();
    await p.getByRole("button", { name: "Tag selected" }).click();
    await p.getByRole("button", { name: "By reference" }).click();
    await p.getByRole("button", { name: "Review 1 scene" }).click();
    await p.getByRole("button", { name: "Tom", exact: true }).last().click();
    await p.getByPlaceholder(/^Add a reference/).fill("lines");
    await p.keyboard.press("Enter");
    await p.getByText("Assign", { exact: true }).last().click();
    await p.locator("select").filter({ hasText: "+ tag" }).last().selectOption("Harbour");
    await p.getByText("Dismissed words").click();
    await p.getByRole("button", { name: /^Restore/ }).click();
  });
});

test("count: goal, words and targets, one by one and all at once", async ({ page }) => {
  await compare(page, async (p) => {
    await importStory(p, "full.md", cardsToMarkdown(fullStory));
    await p.getByRole("button", { name: "Count", exact: true }).click();
    const row = (title: string) =>
      p.getByRole("row", { name: title }).locator('input[type="number"]');
    await p.getByPlaceholder("not set").fill("12000");
    await p.getByRole("button", { name: /^Divide goal equally/ }).click();
    await row("Third").first().fill("450");
    await row("Third").last().fill("");
    await p.getByRole("checkbox", { name: /unplaced scenes in the totals/ }).check();
    await row("Loose").last().fill("77");
    await expect(row("Third").last()).toHaveAttribute("placeholder", "auto");
  });
});

test("count: every target set, cleared, and set again with unplaced scenes", async ({ page }) => {
  await compare(page, async (p) => {
    await importStory(p, "full.md", cardsToMarkdown(fullStory));
    await p.getByRole("button", { name: "Count", exact: true }).click();
    await p.getByPlaceholder("or a number").fill("300");
    await p.getByRole("button", { name: "Set all" }).click();
    await p.getByRole("button", { name: "Clear all targets" }).click();
    await p.getByRole("checkbox", { name: /unplaced scenes in the totals/ }).check();
    await p.getByRole("button", { name: "Set all" }).click();
  });
});

test("staves: a note dragged, and others removed with the key and the menu", async ({ page }) => {
  await compare(page, async (p) => {
    await importStory(p, "full.md", cardsToMarkdown(fullStory));
    await p.getByRole("button", { name: "Staves", exact: true }).click();
    // The prototype marks a note with data-card, and this app with data-scene.
    const notes = p.locator("svg g:is([data-card], [data-scene])");
    await expect(notes).toHaveCount(3);
    const { x, y, width, height } = (await notes.nth(1).boundingBox())!;
    await p.mouse.move(x + width / 2, y + height / 2);
    await p.mouse.down();
    await p.mouse.move(x + width / 2, y + height / 2 - 12, { steps: 4 });
    await p.mouse.up();
    await notes.last().click();
    await p.keyboard.press("Delete");
    await expect(notes).toHaveCount(2);
    await notes.first().click({ button: "right" });
    await p.getByText("Remove from thread", { exact: true }).click();
    await p.getByText("Click again to confirm").click();
    await expect(notes).toHaveCount(1);
  });
});

test("ideas: put in order, set aside, changed, coloured and turned into scenes", async ({
  page,
}) => {
  const names = ["one", "two", "three", "four", "five", "six"];
  const ideas = names.map((id, i) => blankIdea({ id, text: `Idea ${id}`, x: i * 140, y: 20 }));
  await compare(page, async (p) => {
    await importStory(p, "full.md", cardsToMarkdown({ ...fullStory, ideas }));
    await p.getByRole("button", { name: "Ideas", exact: true }).click();
    const idea = (id: string) => p.locator(`[data-idea="${id}"]`);
    const drop = (place: string) => p.locator(`[data-idea-drop="${place}"]`);
    const drag = async (from: Locator, to: Locator) => {
      const [a, b] = [(await from.boundingBox())!, (await to.boundingBox())!];
      await p.mouse.move(a.x + 20, a.y + 20);
      await p.mouse.down();
      await p.mouse.move(b.x + 20, b.y + 20, { steps: 5 });
      await p.mouse.up();
    };
    await p.getByRole("button", { name: "Grid", exact: true }).click();
    await p.waitForTimeout(400);
    await drag(idea("one"), idea("three"));
    await p.waitForTimeout(400);
    await drag(idea("two"), drop("new"));
    await p.waitForTimeout(400);
    await drag(idea("three"), drop("scene:c1"));
    await p.waitForTimeout(400);
    await idea("one").click();
    await p.locator("textarea").fill("Changed\nwords");
    await p.getByRole("button", { name: "Theme", exact: true }).last().click();
    await idea("four").click({ modifiers: ["Shift"] });
    await p.getByRole("button", { name: "Colours", exact: true }).click();
    await p.getByTitle(PASTEL_PALETTE[0][0], { exact: true }).click();
    // The window would lie over the Sketch panel.
    await p.getByRole("button", { name: "Colours", exact: true }).click();
    await p.getByRole("button", { name: "Merge 2 cards" }).click();
    await idea("five").click();
    await p.getByRole("button", { name: "Park", exact: true }).click();
    await expect(p.locator("[data-idea]")).toHaveCount(2);
  });
});

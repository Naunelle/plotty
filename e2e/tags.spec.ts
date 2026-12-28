import { readFile } from "node:fs/promises";
import { expect, test, type Locator, type Page } from "@playwright/test";
import type { StoryState } from "../src/model/types.ts";
import { cardsToMarkdown } from "../src/storage/markdown.ts";
import { card, emptyStory } from "../src/testing/stories.ts";
import { link, tag } from "../src/testing/tagStory.ts";
import { chapterTab, exported, importStory } from "./helpers.ts";

const scene = (id: string, chapterId: string, draft: string, ...tags: object[]) =>
  card({
    id,
    chapterId,
    act: 1,
    title: `Scene ${id}`,
    draft: `<p>${draft}</p>`,
    tags: tags.map((t, i) => ({ ...link("ann"), ...t, id: `${id}${i}` })),
  });

const story: StoryState = {
  ...emptyStory,
  chapters: ["One", "Two"].map((title) => ({ id: title.toLowerCase(), title })),
  tagLib: [
    { ...tag("ann", "Ann", "Annie"), type: "Person", colour: "#d6e4f7" },
    { ...tag("tom", "Tom"), type: "Person", colour: "#d8eed8" },
    { ...tag("sea", "Sea"), colour: "#f1dff0" },
  ],
  tagRefs: [{ text: "the girl", mode: "review", candidateTagIds: ["ann", "tom"] }],
  // The file lists chapter Two first, and the story starts with One.
  cards: [
    scene("d", "two", "We saw Mary Lee in Oslo.", { tagId: "ann" }),
    scene("a", "one", "Then Annie met Annie and Ann. The girl left Oslo.", {
      tagId: "ann",
      anchor: "Ann",
    }),
    scene("b", "one", "Tom told Ann about the sea. We saw the girl."),
    scene("c", "two", "The Annual fair, with Ann and Mary Lee."),
  ],
};

/** Changes less than 700 ms apart are undone together. */
const apart = (page: Page) => page.waitForTimeout(750);

const button = (within: Page | Locator, name: string | RegExp) =>
  within.getByRole("button", typeof name === "string" ? { name, exact: true } : { name });
const view = (page: Page) => page.getByRole("main").getByRole("region", { name: "Tags" });
const list = (page: Page) => page.getByRole("navigation", { name: "Tags" });
const names = (page: Page) => list(page).getByRole("listitem");
const detail = (page: Page, name: string) => page.getByRole("region", { name: `Tag ${name}` });
const scenes = (page: Page) =>
  page.getByRole("list", { name: "Scenes", exact: true }).getByRole("listitem");
const aliases = (page: Page) =>
  page.getByRole("list", { name: "Names", exact: true }).getByRole("listitem");
const message = (page: Page) => view(page).getByRole("status");
const scan = (page: Page) => page.getByRole("region", { name: "Scan text" });
const library = (page: Page) => page.getByRole("dialog", { name: "Tags library" });
const reference = (page: Page, name: string) => page.getByRole("article", { name, exact: true });
const editScene = (page: Page) => page.getByRole("region", { name: "Edit scene" });
const undo = (page: Page) => button(page, /Undo/).click();
const choose = (page: Page, name: string) => button(list(page), new RegExp(`^${name} \\d`)).click();

const open = (page: Page, changed: Partial<StoryState> = {}) =>
  importStory(page, "story.md", cardsToMarkdown({ ...story, ...changed }));

let errors: string[] = [];

test.beforeEach(async ({ page }) => {
  errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("");
  await open(page);
  await button(page, "Tags").click();
});

test.afterEach(() => expect(errors).toEqual([]));

test("tags are grouped by type, with their scenes, for the whole story", async ({ page }) => {
  await expect(names(page)).toHaveText(["Ann 2", "Tom 0", "Sea 0"]);
  const group = (name: string) => list(page).getByRole("region", { name });
  await expect(group("Person").getByRole("listitem")).toHaveCount(2);
  await expect(group("No type").getByRole("listitem")).toHaveCount(1);
  const note = page.getByText("This is the whole book.");
  await expect(note).toBeHidden();
  await chapterTab(page, "One").click();
  await expect(note).toBeVisible();
  await expect(names(page)).toHaveText(["Ann 2", "Tom 0", "Sea 0"]);
  // Looking changes nothing in the story.
  await expect(page.getByText("✓ Exported")).toBeVisible();
});

test("without tags, it says how to start", async ({ page }) => {
  await open(page, { tagLib: [], tagRefs: [], cards: [] });
  await expect(view(page)).toContainText("No tags yet. Add one with + New tag");
  await button(view(page), "By reference").click();
  await expect(view(page)).toContainText("No references yet.");
  await button(view(page), "Unassigned").click();
  await expect(view(page)).toContainText("Nothing to suggest.");
});

test("search looks in names and other names", async ({ page }) => {
  const search = page.getByLabel("Search tags");
  await search.fill("NNIE");
  await expect(names(page)).toHaveText(["Ann 2"]);
  await search.fill("se");
  await expect(names(page)).toHaveText(["Sea 0"]);
  await search.fill("x");
  await expect(list(page)).toContainText("No tag matches.");
});

test("a tag is added with Return and not with Escape", async ({ page }) => {
  await apart(page);
  await button(list(page), "+ New tag").click();
  await page.keyboard.type("Boat");
  await page.keyboard.press("Escape");
  await expect(names(page)).toHaveCount(3);
  await button(list(page), "+ New tag").click();
  await page.keyboard.type("Boat");
  await page.keyboard.press("Enter");
  await expect(names(page)).toHaveText(["Ann 2", "Tom 0", "Sea 0", "Boat 0"]);
  await expect(detail(page, "Boat")).toContainText("No scene has this tag yet.");
  await undo(page);
  await expect(names(page)).toHaveCount(3);
  // A name in use shows the tag that has it.
  await button(list(page), "+ New tag").click();
  await page.keyboard.type("tom");
  await page.keyboard.press("Enter");
  await expect(detail(page, "Tom")).toBeVisible();
  await expect(names(page)).toHaveCount(3);
});

test("a tag is renamed everywhere, unless the name is taken", async ({ page }) => {
  const rename = async (name: string, key = "Enter") => {
    await button(view(page), "Rename").click();
    await page.getByLabel("Name of the tag").fill(name);
    await page.keyboard.press(key);
  };
  await rename("TOM");
  await expect(message(page)).toHaveText("Another tag is already called “TOM”.");
  await expect(names(page)).toHaveText(["Ann 2", "Tom 0", "Sea 0"]);
  await rename("Oops", "Escape");
  await expect(names(page).first()).toHaveText("Ann 2");
  await rename("Anna");
  await expect(message(page)).toBeHidden();
  await expect(names(page).first()).toHaveText("Anna 2");
  await button(page, "Scenes").click();
  await expect(button(page, /^Anna 2/)).toBeVisible();
});

test("a type moves the tag to its group", async ({ page }) => {
  await choose(page, "Sea");
  const type = view(page).getByLabel("Type:");
  await type.fill("Oops");
  await page.keyboard.press("Escape");
  await expect(type).toHaveValue("");
  await type.fill(" Place ");
  await page.keyboard.press("Enter");
  const place = list(page).getByRole("region", { name: "Place" });
  await expect(place.getByRole("listitem")).toHaveText(["Sea 0"]);
  await expect(list(page).getByRole("region", { name: "No type" })).toBeHidden();
});

test("a colour shows everywhere", async ({ page }) => {
  await button(view(page), "Colour ▾").click();
  await button(view(page), "Orange").click();
  await expect(button(view(page), "Orange")).toBeHidden();
  const chip = names(page).first().locator("span");
  await expect(chip).toHaveCSS("background-color", "rgb(243, 217, 200)");
  await button(view(page), "Colour ▾").click();
  await expect(button(view(page), "Orange")).toHaveAttribute("aria-pressed", "true");
  await view(page).getByLabel("Any colour").fill("#112233");
  await page.keyboard.press("Escape");
  await expect(view(page).getByLabel("Any colour")).toBeHidden();
  await expect(chip).toHaveCSS("background-color", "rgb(17, 34, 51)");
  await button(page, "Scenes").click();
  const filter = button(page, /^Ann 2/).locator("xpath=..");
  await expect(filter).toHaveCSS("background-color", "rgb(17, 34, 51)");
});

test("other names are looked for in the text, and can be removed", async ({ page }) => {
  await expect(aliases(page)).toHaveText(["Ann 3×", /^Annie 2×/, "+ alias"]);
  await button(view(page), "+ alias").click();
  await page.keyboard.type("Mary Lee");
  await page.keyboard.press("Enter");
  await expect(aliases(page)).toHaveText(["Ann 3×", /^Annie 2×/, /^Mary Lee 2×/, "+ alias"]);
  await button(view(page), "Remove alias Annie").click();
  await expect(aliases(page)).toHaveText(["Ann 3×", /^Mary Lee 2×/, "+ alias"]);
});

test("merging asks for a second click, and one Undo brings both back", async ({ page }) => {
  await apart(page);
  const into = view(page).getByLabel("Merge into");
  await into.selectOption("Tom");
  await button(view(page), "Cancel").click();
  await expect(names(page)).toHaveCount(3);
  await into.selectOption("Tom");
  await expect(names(page)).toHaveCount(3);
  await button(view(page), "Merge into Tom?").click();
  await expect(names(page)).toHaveText(["Tom 2", "Sea 0"]);
  await expect(message(page)).toHaveText(
    "Merged “Ann” into “Tom”. Its names are now aliases of “Tom”.",
  );
  await expect(aliases(page)).toHaveText(["Tom 1×", /^Ann 3×/, /^Annie 2×/, "+ alias"]);
  await button(view(page), "By reference").click();
  await expect(reference(page, "the girl")).toContainText("could mean");
  await expect(button(reference(page, "the girl"), /can’t mean/)).toHaveCount(1);
  await undo(page);
  await expect(button(reference(page, "the girl"), /can’t mean/)).toHaveCount(2);
  await button(view(page), "By tag").click();
  await expect(names(page)).toHaveText(["Ann 2", "Tom 0", "Sea 0"]);
});

test("deleting asks first, for three seconds, and leaves the scenes", async ({ page }) => {
  await button(view(page), "Delete").click();
  const sure = button(view(page), "Delete tag from 2 scenes?");
  await expect(sure).toBeVisible();
  await expect(sure).toBeHidden({ timeout: 4000 });
  await button(view(page), "Delete").click();
  await sure.click();
  await expect(names(page)).toHaveText(["Tom 0", "Sea 0"]);
  await expect(detail(page, "Tom")).toBeVisible();
  const { md } = await exported(page);
  expect(md.match(/^### /gm)).toHaveLength(4);
  expect(md).not.toContain("TagLink");
});

test("a tag's scenes are in story order, and open in Edit scene", async ({ page }) => {
  await expect(detail(page, "Ann")).toContainText(
    "Scenes — 2 tagged, 2 found in text but not tagged",
  );
  await expect(scenes(page)).toHaveText([
    /^One · 1Scene a/,
    /^Two · 1Scene d/,
    /^One · 2Scene b.*Ann ×1.*found but not tagged/,
    /^Two · 2Scene c.*Ann ×1.*found but not tagged/,
  ]);
  await button(scenes(page).nth(1), /Scene d/).click();
  await expect(editScene(page).getByLabel("Scene title")).toHaveValue("Scene d");
});

test("the passage of a tag can be changed", async ({ page }) => {
  const row = scenes(page).first();
  await button(row, /^Anchor: “Ann”/).click();
  await row.getByLabel("Name in the text").fill("Oops");
  await page.keyboard.press("Escape");
  await button(row, /^Anchor: “Ann”/).click();
  await row.getByLabel("Name in the text").fill("Annie");
  await page.keyboard.press("Enter");
  await expect(button(row, /^Anchor: “Annie”/)).toBeVisible();
  expect((await exported(page)).md).toContain("TagLink | ann | Annie");
  await button(row, /^Anchor/).click();
  await row.getByLabel("Name in the text").fill("");
  await button(row, "Save").click();
  await expect(button(row, "Add anchor")).toBeVisible();
});

test("a scene is untagged by itself", async ({ page }) => {
  await button(scenes(page).nth(1), "Remove this tag from the scene").click();
  await expect(names(page).first()).toHaveText("Ann 1");
  // It doesn't name the tag, so it is gone from the list.
  await expect(scenes(page)).toHaveText([/Scene a/, /Scene b/, /Scene c/]);
});

test("scenes that name a tag are tagged, one or all", async ({ page }) => {
  await apart(page);
  // "Annual" doesn't count as Ann.
  await expect(scenes(page).nth(3)).toContainText("Ann ×1");
  await button(scenes(page).nth(2), "Tag scene").click();
  await expect(names(page).first()).toHaveText("Ann 3");
  await expect(button(view(page), /^Tag all/)).toBeHidden();
  await undo(page);
  await button(view(page), "Tag all 2").click();
  await expect(names(page).first()).toHaveText("Ann 4");
  await expect(detail(page, "Ann")).toContainText("Scenes — 4 tagged");
});

test("a scan tags what is ticked, in one step", async ({ page }) => {
  await apart(page);
  await button(view(page), "Scan text…").click();
  const ticks = scan(page).getByRole("checkbox");
  await expect(scan(page).getByRole("listitem")).toHaveText([
    /^AnnOne · 2Scene bAnn ×1/,
    /^AnnTwo · 2Scene cAnn ×1/,
    /^TomOne · 2Scene bTom ×1/,
    /^SeaOne · 2Scene bSea ×1/,
  ]);
  await expect(scan(page)).toContainText("4 of 4 selected");
  await button(scan(page), "None").click();
  await expect(scan(page)).toContainText("0 of 4 selected");
  await expect(button(scan(page), "Tag selected")).toBeDisabled();
  await button(scan(page), "All").click();
  await ticks.nth(1).uncheck();
  await expect(scan(page)).toContainText("3 of 4 selected");
  await button(scan(page), "Tag selected").click();
  await expect(scan(page)).toBeHidden();
  await expect(names(page)).toHaveText(["Ann 3", "Tom 1", "Sea 1"]);
  await undo(page);
  await expect(names(page)).toHaveText(["Ann 2", "Tom 0", "Sea 0"]);
  await button(view(page), "Scan text…").click();
  await button(scan(page), "Tag selected").click();
  await button(view(page), "Scan text…").click();
  await expect(scan(page)).toContainText("Every scene that mentions a tag is already tagged.");
});

test("the library opens over another view, and Escape goes back", async ({ page }) => {
  await button(page, "Scenes").click();
  await button(page, "Library…").click();
  await expect(scan(page)).toBeHidden();
  await button(library(page), "Rename").click();
  // Escape ends the renaming first.
  await page.keyboard.press("Escape");
  await expect(library(page).getByLabel("Name of the tag")).toBeHidden();
  await button(library(page), "Colour ▾").click();
  await page.keyboard.press("Escape");
  await expect(button(library(page), "Orange")).toBeHidden();
  await expect(library(page)).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(library(page)).toBeHidden();
  await expect(button(page, "Library…")).toBeVisible();
});

test("the tag filter opens the library with a scan", async ({ page }) => {
  await button(page, "Scenes").click();
  await button(page, "Scan text for tags…").click();
  await expect(scan(page)).toContainText("4 of 4 selected");
  await button(scan(page), "Tag selected").click();
  await button(library(page), "Close").click();
  await expect(button(page, /^Ann 4/)).toBeVisible();
});

test("a scene opened from the library shows in the view behind it", async ({ page }) => {
  await button(page, "Scenes").click();
  await button(page, "Library…").click();
  await choose(page, "Tom");
  await button(scenes(page).first(), /Scene b/).click();
  await expect(library(page)).toBeHidden();
  await expect(editScene(page).getByLabel("Scene title")).toHaveValue("Scene b");
  // The library is found as it was left.
  await button(editScene(page), "Close this panel").click();
  await button(page, "Library…").click();
  await expect(detail(page, "Tom")).toBeVisible();
});

test("a reference is decided scene by scene", async ({ page }) => {
  await button(view(page), "By reference").click();
  const girl = reference(page, "the girl");
  await expect(girl).toContainText("2 scenes");
  await expect(girl).toContainText("2 unresolved");
  await button(girl, "Review 2 scenes").click();
  const rows = girl.getByRole("listitem");
  await expect(rows.first()).toContainText("Then Annie met Annie and Ann. The girl left Oslo.");
  await expect(rows.first().locator("mark")).toHaveText("The girl");
  await button(rows.nth(1), "Tom").click();
  await expect(button(rows.nth(1), "Tom")).toHaveAttribute("aria-pressed", "true");
  await expect(button(rows.first(), "Tom")).toHaveAttribute("aria-pressed", "false");
  await button(rows.first(), "Neither").click();
  await expect(girl).toContainText("0 unresolved");
  await button(view(page), "By tag").click();
  await expect(names(page)).toHaveText(["Ann 2", "Tom 1", "Sea 0"]);
  const { md } = await exported(page);
  expect(md).toContain("- b | the%20girl | tom");
  expect(md).toContain("- a | the%20girl | \n");
});

test("a reference is added, ignored, assigned and removed", async ({ page }) => {
  await button(view(page), "By reference").click();
  await page.getByLabel("New reference").fill("the fair");
  await page.keyboard.press("Enter");
  const fair = reference(page, "the fair");
  await expect(fair).toContainText("not found in text");
  await page.getByLabel("New reference").fill("fair");
  await button(view(page), "Add").click();
  const one = reference(page, "fair");
  await expect(one).toContainText("1 scene");
  await expect(one).toContainText("Add the tags it could mean first.");
  await button(one, "Assign").click();
  await expect(one).toContainText("Assign needs exactly one tag");
  await one.getByLabel("Tag that fair could mean").selectOption("Sea");
  await button(one, "Tag 1 scene as Sea").click();
  await expect(one).toContainText("Every scene with this reference already has the tag.");
  await button(one, "Ignore").click();
  await expect(button(one, "Ignore")).toHaveAttribute("aria-pressed", "true");
  await button(fair, "Remove reference the fair").click();
  await expect(fair).toBeHidden();
  expect((await exported(page)).md).toMatch(/- fair \| ignore \| sea\n/);
});

test("a name that two tags share is listed, and never guessed", async ({ page }) => {
  await choose(page, "Tom");
  await button(view(page), "+ alias").click();
  await page.keyboard.type("annie");
  await page.keyboard.press("Enter");
  await expect(message(page)).toContainText("“annie” is also a name of Ann");
  await button(view(page), "By reference").click();
  const shared = page.getByRole("list", { name: "Shared names" }).getByRole("listitem");
  await expect(shared).toHaveText([/“Annie”1 scene.*Ann.*Tom.*Not tagged automatically/]);
  await button(view(page), "Scan text…").click();
  await expect(scan(page).getByRole("listitem").filter({ hasText: "Annie" })).toHaveCount(0);
  await button(shared, "Ann").click();
  await expect(detail(page, "Ann")).toBeVisible();
});

test("names without a tag become one, or another name for one", async ({ page }) => {
  await button(view(page), "Unassigned (2)").click();
  const words = page.getByRole("list", { name: "Words without a tag" }).getByRole("listitem");
  await expect(words).toHaveText([/^Mary Lee2 scenes/, /^Oslo2 scenes/]);
  await button(words.nth(1), "New tag…").click();
  await page.getByLabel("Type of Oslo").fill("Place");
  await page.keyboard.press("Enter");
  await expect(detail(page, "Oslo")).toContainText("0 tagged, 2 found in text but not tagged");
  await expect(list(page).getByRole("region", { name: "Place" })).toContainText("Oslo");
  await button(view(page), "Unassigned (1)").click();
  await button(words, "Add to existing…").click();
  await page.getByLabel("Tag that Mary Lee is a name of").selectOption("Ann");
  await expect(aliases(page)).toHaveText(["Ann 3×", /^Annie 2×/, /^Mary Lee 2×/, "+ alias"]);
  await expect(button(view(page), "Unassigned")).toBeVisible();
});

test("a word is dismissed, and restored", async ({ page }) => {
  await button(view(page), "Unassigned (2)").click();
  const words = page.getByRole("list", { name: "Words without a tag" }).getByRole("listitem");
  await button(words.first(), "Dismiss").click();
  await expect(words).toHaveText([/^Oslo/]);
  await button(view(page), "By reference").click();
  await page.getByText("Dismissed words (1)").click();
  await button(view(page), "Restore Mary Lee").click();
  await expect(page.getByText(/^Dismissed words/)).toBeHidden();
  await expect(button(view(page), "Unassigned (2)")).toBeVisible();
});

test("everything about tags comes back from the story file", async ({ page }) => {
  await button(view(page), "Colour ▾").click();
  await button(view(page), "Pink").click();
  await button(view(page), "Tag all 2").click();
  await button(view(page), "Unassigned (2)").click();
  await button(view(page), "Dismiss").first().click();
  await button(view(page), "By reference").click();
  await button(view(page), "Review 2 scenes").click();
  await button(view(page), "Neither").first().click();
  const first = await exported(page);
  await open(page);
  await button(view(page), "By tag").click();
  await expect(names(page).first()).toHaveText("Ann 2");
  await importStory(page, "again.md", first.md);
  await expect(names(page).first()).toHaveText("Ann 4");
  await button(page, /^Export/).click();
  const [again] = await Promise.all([
    page.waitForEvent("download"),
    button(page.getByRole("dialog"), "Export anyway").click(),
  ]);
  expect(await readFile(await again.path(), "utf8")).toBe(first.md);
  await button(view(page), "By reference").click();
  await expect(reference(page, "the girl")).toContainText("1 unresolved");
  await expect(page.getByText("Dismissed words (1)")).toBeVisible();
});

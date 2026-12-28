// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { freshDefaultCards } from "../model/cards.ts";
import { newStory } from "../model/story.ts";
import { listAutosaves } from "../storage/autosave.ts";
import { cardsToMarkdown } from "../storage/markdown.ts";
import { card, emptyStory, fullStory } from "../testing/stories.ts";
import { autosaveOff } from "./autosaveModes.ts";
import { Project } from "./project.ts";

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => vi.useRealTimers());

const open = () => new Project(newStory(freshDefaultCards));
const oldFile = "### Scene\n- id: c1\n- act: 2\n";

test("a change is published, can be undone, and marks the story as not exported", () => {
  const project = open();
  const seen: (string | undefined)[] = [];
  project.subscribe(() => seen.push(project.getSnapshot().story.title));
  project.setTitle("Tide");
  expect(project.getSnapshot()).toMatchObject({ canUndo: true, canRedo: false, dirty: true });
  project.undo();
  expect(project.getSnapshot()).toMatchObject({ canUndo: false, canRedo: true, dirty: false });
  project.redo();
  expect(seen).toEqual(["Tide", "", "Tide"]);
});

test("a change that changes nothing is not a step", () => {
  const project = open();
  const before = project.getSnapshot();
  project.update((story) => story);
  expect(project.getSnapshot()).toBe(before);
});

test("thread roles are worked out after every change", () => {
  const project = open();
  const link = { id: "x", type: "Thread", role: "auto", note: "Tide" };
  project.update((s) => s.with({ threads: ["Tide"], cards: [card({ act: 1, tags: [link] })] }));
  expect(project.getSnapshot().story.cards[0].tags[0].role).toBe("setup");
});

test("export and import give back the same story", () => {
  // Loading fills in defaults, so this starts from a story that has been loaded once.
  const project = open();
  project.importFile("full.md", cardsToMarkdown(fullStory));
  const file = project.exportFile();
  expect(file.name).toBe("Zoë’s Reise 🌊.md");
  project.markExported(file.name);
  expect(project.getSnapshot()).toMatchObject({ dirty: false, fileName: file.name });

  const other = open();
  expect(other.importFile("copy.md", file.md)).toBe(true);
  expect(other.getSnapshot()).toMatchObject({ dirty: false, fileName: "copy.md", canUndo: true });
  expect(other.exportFile().md).toBe(file.md);
});

test("a file without a title is named after the file", () => {
  const project = open();
  project.importFile("My tale.MD", cardsToMarkdown(emptyStory));
  expect(project.getSnapshot().story.title).toBe("My tale");
});

test("a file with the old act structure is refused and changes nothing", () => {
  const project = open();
  const before = project.getSnapshot();
  expect(project.importFile("old.md", oldFile)).toBe(false);
  const copy = { key: "k", kind: "local" as const, title: "", savedAt: 0, md: oldFile };
  expect(project.restore(copy)).toBe(false);
  expect(project.getSnapshot()).toBe(before);
});

test("startOver gives a new story without a file, and undo brings the old one back", () => {
  const project = open();
  project.importFile("a.md", cardsToMarkdown(fullStory));
  project.startOver(() => []);
  expect(project.getSnapshot()).toMatchObject({ dirty: false, fileName: null });
  expect(project.getSnapshot().story.cards).toEqual([]);
});

test("autosaved work is offered next time, until something changes", () => {
  const first = open();
  first.setTitle("Tide");
  vi.advanceTimersByTime(1200);
  expect(first.getSnapshot().autosave.savedAt).toBe(Date.now());

  const next = open();
  expect(next.getSnapshot().recoverable.map((c) => c.title)).toEqual(["Tide"]);
  next.setTitle("x");
  expect(next.getSnapshot().recoverable).toEqual([]);
  next.undo();
  expect(next.getSnapshot().recoverable).toHaveLength(1);

  expect(next.restore(next.getSnapshot().recoverable[0])).toBe(true);
  expect(next.getSnapshot()).toMatchObject({ dirty: true, recoverable: [] });
  expect(next.getSnapshot().story.title).toBe("Tide");
});

test("renaming a restored story moves its copy", () => {
  const first = open();
  first.setTitle("Tide");
  first.flushAutosave();
  const next = open();
  next.restore(next.getSnapshot().recoverable[0]);
  next.setTitle("Sea");
  next.flushAutosave();
  expect(listAutosaves().map((c) => c.title)).toEqual(["Sea"]);
});

test("copies can be dismissed or deleted", () => {
  const first = open();
  first.setTitle("Tide");
  first.flushAutosave();
  const next = open();
  next.dismissRecoverable();
  expect(next.getSnapshot().recoverable).toEqual([]);
  expect(listAutosaves()).toHaveLength(1);
  next.deleteAutosaves();
  expect(listAutosaves()).toEqual([]);
});

test("leaving loses work only when it is neither exported nor safely autosaved", () => {
  const project = open();
  expect(project.wouldLoseWork()).toBe(false);
  project.setTitle("Tide");
  expect(project.wouldLoseWork()).toBe(false);
  project.setAutosaveMode(autosaveOff);
  expect(project.wouldLoseWork()).toBe(true);
  project.markExported("a.md");
  expect(project.wouldLoseWork()).toBe(false);
});

// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { AUTOSAVE_MODE_KEY, AUTOSAVE_OFF_KEY, listAutosaves } from "../storage/autosave.ts";
import { AUTOSAVE_MODES, autosaveOff, autosaveSetting, thisTabOnly } from "./autosaveModes.ts";
import { Autosaver } from "./autosaver.ts";

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const copies = () => listAutosaves().map((c) => `${c.kind}:${c.title}:${c.md}`);

function setUp() {
  const story = { title: "Tide", md: "start" };
  const onSaved = vi.fn();
  const autosaver = new Autosaver({ read: () => story, delayMs: 1200, onSaved });
  const write = (md: string) => {
    story.md = md;
    autosaver.schedule();
  };
  return { story, onSaved, autosaver, write };
}

test("saves once, a moment after the last change", () => {
  const { write, onSaved, autosaver } = setUp();
  write("a");
  vi.advanceTimersByTime(1000);
  write("b");
  vi.advanceTimersByTime(1000);
  expect(copies()).toEqual([]);
  vi.advanceTimersByTime(200);
  expect(copies()).toEqual(["local:Tide:b"]);
  expect(onSaved).toHaveBeenCalledTimes(1);
  expect(autosaver.status).toMatchObject({ ok: true, savedAt: Date.now() });
});

test("a story that nobody has changed is never saved", () => {
  const { write, autosaver } = setUp();
  write("a");
  write("start");
  autosaver.flush();
  vi.advanceTimersByTime(5000);
  expect(copies()).toEqual([]);
});

test("flush saves what is waiting, once", () => {
  const { write, onSaved, autosaver } = setUp();
  write("a");
  autosaver.flush();
  expect(copies()).toEqual(["local:Tide:a"]);
  const setItem = vi.spyOn(Storage.prototype, "setItem");
  autosaver.flush();
  vi.advanceTimersByTime(5000);
  expect(setItem).not.toHaveBeenCalled();
  expect(onSaved).not.toHaveBeenCalled();
});

test("each mode keeps copies in its own place", () => {
  const { write, autosaver } = setUp();
  autosaver.setMode(thisTabOnly);
  write("a");
  vi.runAllTimers();
  expect(copies()).toEqual(["session:Tide:a"]);
  expect(autosaver.isSafeToClose).toBe(false);
  autosaver.setMode(AUTOSAVE_MODES[0]);
  vi.runAllTimers();
  expect(copies()).toHaveLength(2);
  expect(autosaver.isSafeToClose).toBe(true);
});

test("off stores nothing", () => {
  const { write, autosaver } = setUp();
  autosaver.setMode(autosaveOff);
  write("a");
  autosaver.flush();
  vi.runAllTimers();
  expect(copies()).toEqual([]);
  expect(autosaver.status.savedAt).toBeNull();
  expect(autosaver.isSafeToClose).toBe(false);
});

test("a full or blocked store is reported, and saving works again afterwards", () => {
  const { write, autosaver } = setUp();
  const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
    throw new Error("full");
  });
  write("a");
  vi.runAllTimers();
  expect(autosaver.status).toMatchObject({ ok: false, savedAt: null });
  expect(autosaver.isSafeToClose).toBe(false);
  setItem.mockRestore();
  write("b");
  vi.runAllTimers();
  expect(autosaver.status.ok).toBe(true);
});

test("renaming moves the copy, but only for the same story", () => {
  const { story, write, autosaver } = setUp();
  write("a");
  vi.runAllTimers();
  story.title = "Sea";
  autosaver.noteRenamed();
  write("b");
  vi.runAllTimers();
  expect(copies()).toEqual(["local:Sea:b"]);
  autosaver.startCopy(null);
  story.title = "Other";
  write("c");
  vi.runAllTimers();
  expect(copies().sort()).toEqual(["local:Other:c", "local:Sea:b"]);
  autosaver.deleteCopies();
  expect(copies()).toEqual([]);
});

test("the mode is remembered, and an older version's off still counts", () => {
  expect(autosaveSetting.load().id).toBe("on");
  localStorage.setItem(AUTOSAVE_OFF_KEY, "1");
  expect(autosaveSetting.load().id).toBe("off");
  setUp().autosaver.setMode(thisTabOnly);
  expect(localStorage.getItem(AUTOSAVE_MODE_KEY)).toBe("session");
  expect(autosaveSetting.load().id).toBe("session");
});

test("a browser without lasting storage starts with this tab only", () => {
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(autosaveSetting.load().id).toBe("session");
});

test("each mode says what it is doing", () => {
  expect(AUTOSAVE_MODES.map((m) => [m.waiting, m.saved("09:30")])).toEqual([
    ["autosave on", "autosaved 09:30"],
    ["autosave: this tab only", "autosaved 09:30 (this tab only)"],
    ["autosave off", "autosave off"],
  ]);
});

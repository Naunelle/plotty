// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import {
  AUTOSAVE_PREFIX,
  clearAutosaves,
  dropAutosaveKey,
  listAutosaves,
  readAutosaves,
  storeFor,
  writeAutosave,
} from "./autosave.ts";

let now = 0;
beforeEach(() => {
  now = 1000;
  vi.spyOn(Date, "now").mockImplementation(() => ++now);
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const titles = () => listAutosaves().map((a) => `${a.kind}:${a.title}`);

test("storeFor picks the browser store, or null when it is blocked", () => {
  expect(storeFor("local")).toBe(localStorage);
  expect(storeFor("session")).toBe(sessionStorage);
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(storeFor("local")).toBeNull();
  expect(() => writeAutosave("A", "x", "local")).toThrow("storage unavailable");
  expect(listAutosaves()).toEqual([]);
});

test("writeAutosave saves one copy per title in the chosen store", () => {
  writeAutosave("A", "one", "local");
  writeAutosave("A", "two", "local");
  writeAutosave(undefined, "three", "session");
  expect(listAutosaves()).toEqual([
    { key: AUTOSAVE_PREFIX + "Untitled", kind: "session", md: "three", title: "", savedAt: 1003 },
    { key: AUTOSAVE_PREFIX + "A", kind: "local", md: "two", title: "A", savedAt: 1002 },
  ]);
});

test("writeAutosave keeps the eight newest stories in a store", () => {
  writeAutosave("other", "x", "session");
  for (let i = 0; i < 10; i++) writeAutosave(`S${i}`, "x", "local");
  expect(titles()).toEqual([
    ...[9, 8, 7, 6, 5, 4, 3, 2].map((i) => `local:S${i}`),
    "session:other",
  ]);
});

test("listAutosaves skips damaged entries and other people's keys", () => {
  localStorage.setItem("unrelated", "{}");
  localStorage.setItem(AUTOSAVE_PREFIX + "bad", "{");
  localStorage.setItem(AUTOSAVE_PREFIX + "empty", '{"md":""}');
  localStorage.setItem(AUTOSAVE_PREFIX + "bare", '{"md":"x"}');
  expect(listAutosaves()).toEqual([
    { key: AUTOSAVE_PREFIX + "bare", kind: "local", md: "x", title: "", savedAt: 0 },
  ]);
});

test("readAutosaves gives the newest copy of each title", () => {
  writeAutosave("A", "older", "local");
  writeAutosave("A", "newer", "session");
  writeAutosave("B", "b", "local");
  expect(readAutosaves().map((a) => a.md)).toEqual(["b", "newer"]);
});

test("dropAutosaveKey removes the story from both stores", () => {
  writeAutosave("A", "x", "local");
  writeAutosave("A", "x", "session");
  writeAutosave("B", "x", "local");
  dropAutosaveKey(AUTOSAVE_PREFIX + "A");
  expect(titles()).toEqual(["local:B"]);
});

test("clearAutosaves removes only autosaves", () => {
  localStorage.setItem("unrelated", "kept");
  writeAutosave("A", "x", "local");
  writeAutosave("B", "x", "session");
  clearAutosaves();
  expect(listAutosaves()).toEqual([]);
  expect(localStorage.getItem("unrelated")).toBe("kept");
});

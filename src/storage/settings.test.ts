// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { fullWidthSetting, lookSetting, tabsSetting, tipsSeenSetting } from "./settings.ts";

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

test("a setting keeps the prototype's key and format", () => {
  expect(fullWidthSetting.load()).toBe(true);
  fullWidthSetting.save(false);
  expect(localStorage.getItem("storyshape:fullwidth")).toBe("0");
  expect(fullWidthSetting.load()).toBe(false);
  lookSetting.save("neon");
  expect(localStorage.getItem("storyshape:look")).toBe("neon");
  expect(lookSetting.load()).toBe("neon");
});

test("dismissed tips are a list of ids, and an empty list leaves nothing behind", () => {
  tipsSeenSetting.save(["autosave"]);
  expect(localStorage.getItem("storyshape:tips-seen")).toBe('["autosave"]');
  expect(tipsSeenSetting.load()).toEqual(["autosave"]);
  tipsSeenSetting.save([]);
  expect(localStorage.getItem("storyshape:tips-seen")).toBeNull();
});

test("damaged settings count as none", () => {
  localStorage.setItem("storyshape:tips-seen", "{oops");
  expect(tipsSeenSetting.load()).toEqual([]);
  localStorage.setItem("storyshape:tips-seen", '{"a":1}');
  expect(tipsSeenSetting.load()).toEqual([]);
});

test("tab preferences are tidied when saved", () => {
  tabsSetting.save({ order: ["Text", "Nonsense"], hidden: ["Tags"], start: "Text" });
  const prefs = tabsSetting.load();
  expect(prefs.order[0]).toBe("Text");
  expect(prefs.order).not.toContain("Nonsense");
  expect(prefs).toMatchObject({ hidden: ["Tags"], start: "Text" });
});

test("a browser that blocks storage gives the defaults", () => {
  vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
    throw new Error("blocked");
  });
  expect(() => fullWidthSetting.save(false)).not.toThrow();
  expect(fullWidthSetting.load()).toBe(true);
});

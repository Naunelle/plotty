// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import {
  colourStripSetting,
  coloursPlaceSetting,
  fullWidthSetting,
  lookSetting,
  sceneWindowSetting,
  tabsSetting,
  tipsSeenSetting,
} from "./settings.ts";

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

test("a switch is off until it is turned on", () => {
  expect(colourStripSetting.load()).toBe(false);
  colourStripSetting.save(true);
  expect(localStorage.getItem("storyshape:colourstrip")).toBe("1");
  expect(colourStripSetting.load()).toBe(true);
});

test("a window's place is kept, and one that isn't whole counts as none", () => {
  expect(coloursPlaceSetting.load()).toBeNull();
  coloursPlaceSetting.save({ left: 5, top: 7 });
  expect(localStorage.getItem("storyshape:palettefloatpos")).toBe('{"left":5,"top":7}');
  expect(coloursPlaceSetting.load()).toEqual({ left: 5, top: 7 });
  coloursPlaceSetting.save(null);
  expect(localStorage.getItem("storyshape:palettefloatpos")).toBeNull();
  for (const damaged of ['{"x":1,"y":2,"w":3}', '{"x":1,"y":2,"w":3,"h":"4"}', "{oops", "7"]) {
    localStorage.setItem("storyshape:scenefloatgeom", damaged);
    expect(sceneWindowSetting.load()).toBeNull();
  }
});

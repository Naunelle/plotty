// @vitest-environment jsdom
import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import {
  colourStripSetting,
  coloursPlaceSetting,
  fullWidthSetting,
  lookSetting,
  sceneWindowSetting,
  smartQuotesSetting,
  tabsSetting,
  findSideSetting,
  textPanelSidesSetting,
  jotterBoxSetting,
  textListWidthSetting,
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

test("smart quotes are on until they are turned off", () => {
  expect(smartQuotesSetting.load()).toBe(true);
  smartQuotesSetting.save(false);
  expect(localStorage.getItem("storyshape:smartquotes")).toBe("off");
  expect(smartQuotesSetting.load()).toBe(false);
});

test("Find & replace is at the right until it is moved", () => {
  expect(findSideSetting.load()).toBe("right");
  localStorage.setItem(
    "storyshape:panelsides",
    '{"scene":"float","notes":"right","find":"bottom"}',
  );
  expect(findSideSetting.load()).toBe("bottom");
  findSideSetting.save("right");
  expect(findSideSetting.load()).toBe("right");
});

test("a width outside its limits counts as none", () => {
  const load = (saved: string) => {
    localStorage.setItem("storyshape:textcolw", saved);
    return textListWidthSetting.load();
  };
  expect(["180", "412", "801", "9", "wide"].map(load)).toEqual([180, 412, 300, 300, 300]);
});

test("the Jotter is found where it was left, collapsed or not", () => {
  const box = { x: 1, y: 2, w: 300, h: 200, collapsed: true };
  expect(jotterBoxSetting.load()).toBeNull();
  jotterBoxSetting.save(box);
  expect(jotterBoxSetting.load()).toEqual(box);
  localStorage.setItem("storyshape:scratchpadgeom", '{"x":1,"y":2,"w":300,"h":200}');
  expect(jotterBoxSetting.load()).toEqual({ ...box, collapsed: false });
});

test("each view's side for the scene text is read as the original saved it", () => {
  expect(textPanelSidesSetting.load()).toEqual({ shared: "right", locked: {} });
  const saved = '{"def":"drawer","locks":{"Scenes":"side"}}';
  localStorage.setItem("storyshape:panelmode", saved);
  const sides = { shared: "bottom", locked: { Scenes: "right" } } as const;
  expect(textPanelSidesSetting.load()).toEqual(sides);
  textPanelSidesSetting.save(sides);
  expect(localStorage.getItem("storyshape:panelmode")).toBe(saved);
});

// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vite-plus/test";
import {
  SCREEN_CLS,
  TABS_KEY,
  VIEWS,
  loadTabPrefs,
  lsDelCls,
  lsGetCls,
  lsSetCls,
  normaliseTabPrefs,
} from "./preferences.ts";

beforeEach(() => localStorage.clear());
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.resetModules();
});

describe("settings kept per kind of screen", () => {
  test("a value for this kind of screen wins over a general one", () => {
    expect(SCREEN_CLS).toBe("desk");
    expect(lsGetCls("k")).toBeNull();
    localStorage.setItem("k", "general");
    expect(lsGetCls("k")).toBe("general");
    lsSetCls("k", "mine");
    expect(localStorage.getItem("k:desk")).toBe("mine");
    expect(lsGetCls("k")).toBe("mine");
  });

  test("lsDelCls removes both", () => {
    localStorage.setItem("k", "general");
    lsSetCls("k", "mine");
    lsDelCls("k");
    expect(localStorage).toHaveLength(0);
  });

  test("nothing breaks when the browser blocks storage", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(lsGetCls("k")).toBeNull();
    expect(() => lsSetCls("k", "v")).not.toThrow();
    expect(() => lsDelCls("k")).not.toThrow();
    expect(loadTabPrefs().start).toBe("Wheel");
  });

  test.each([
    ["a tablet held upright", 5, "iPad", 700, 900, "touch-p"],
    ["a tablet on its side", 5, "Macintosh", 900, 700, "touch-l"],
    ["a touch laptop", 5, "Windows", 900, 700, "desk"],
  ])("%s", async (_name, maxTouchPoints, userAgent, innerWidth, innerHeight, expected) => {
    vi.stubGlobal("navigator", { maxTouchPoints, userAgent });
    vi.stubGlobal("innerWidth", innerWidth);
    vi.stubGlobal("innerHeight", innerHeight);
    vi.resetModules();
    expect((await import("./preferences.ts")).SCREEN_CLS).toBe(expected);
  });

  test("without a browser it counts as a desktop", async () => {
    vi.stubGlobal("navigator", undefined);
    vi.resetModules();
    expect((await import("./preferences.ts")).SCREEN_CLS).toBe("desk");
  });
});

describe("tabs", () => {
  test("normaliseTabPrefs updates old names, drops unknown ones and adds missing tabs", () => {
    const p = normaliseTabPrefs({
      order: ["Words", "Scene", "Chapters", "Nonsense", "Wheel"],
      hidden: ["Words", "Nonsense"],
      start: "Chapters",
    });
    expect(p.order.slice(0, 3)).toEqual(["Count", "Scenes", "Wheel"]);
    expect([...p.order].sort()).toEqual([...VIEWS].sort());
    expect(p.hidden).toEqual(["Count"]);
    expect(p.start).toBe("Scenes");
  });

  test("normaliseTabPrefs starts on the wheel by default", () => {
    const standard = { order: VIEWS, hidden: [], start: "Wheel" };
    expect(normaliseTabPrefs(null)).toEqual(standard);
    expect(normaliseTabPrefs({ start: "Nonsense" })).toEqual(standard);
  });

  test("loadTabPrefs reads what was saved", () => {
    const saved = { order: [...VIEWS].reverse(), hidden: ["Ideas"], start: "Text" };
    localStorage.setItem(TABS_KEY, JSON.stringify(saved));
    expect(loadTabPrefs()).toEqual(saved);
  });

  test("loadTabPrefs falls back when nothing usable was saved", () => {
    const standard = normaliseTabPrefs(null);
    expect(loadTabPrefs()).toEqual(standard);
    for (const bad of ["{", "5", '{"order":5}', '{"order":[],"hidden":{}}', '{"start":7}']) {
      localStorage.setItem(TABS_KEY, bad);
      expect(loadTabPrefs(), bad).toEqual(standard);
    }
  });

  test("a phone or tablet starts with only the wheel and ideas showing", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    vi.resetModules();
    const { loadTabPrefs: load } = await import("./preferences.ts");
    expect(load()).toMatchObject({
      start: "Wheel",
      hidden: VIEWS.filter((v) => v !== "Wheel" && v !== "Ideas"),
    });
  });
});

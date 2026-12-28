/* Per-device view preferences, kept in localStorage. */
import type { TabPrefs } from "../model/types.ts";
import { isRecord, parseJson } from "./json.ts";

export const TOUCH_FIRST =
  typeof window !== "undefined" &&
  !!window.matchMedia &&
  window.matchMedia("(pointer: coarse)").matches;

export const SCREEN_CLS = (() => {
  try {
    const touch =
      navigator.maxTouchPoints > 1 && /Macintosh|iPad|iPhone|Android/.test(navigator.userAgent);
    return touch ? (window.innerWidth < window.innerHeight ? "touch-p" : "touch-l") : "desk";
  } catch {
    return "desk";
  }
})();

export const lsGetCls = (k: string): string | null => {
  try {
    const v = localStorage.getItem(k + ":" + SCREEN_CLS);
    return v !== null ? v : localStorage.getItem(k);
  } catch {
    return null;
  }
};

export const lsSetCls = (k: string, v: string): void => {
  try {
    localStorage.setItem(k + ":" + SCREEN_CLS, v);
  } catch {}
};

export const lsDelCls = (k: string): void => {
  try {
    localStorage.removeItem(k + ":" + SCREEN_CLS);
    localStorage.removeItem(k);
  } catch {}
};

export const VIEWS = [
  "Scenes",
  "Book",
  "Wheel",
  "Ideas",
  "Threads",
  "Staves",
  "Count",
  "Text",
  "Tags",
];

export const TABS_KEY = "storyshape:tabs";

export function normaliseTabPrefs(prefs: Partial<TabPrefs> | null | undefined): TabPrefs {
  let p = prefs || {};
  const ren = (v: string) =>
    v === "Words" ? "Count" : v === "Scene" || v === "Chapters" ? "Scenes" : v;
  p = {
    ...p,
    order: (p.order || []).map(ren),
    hidden: (p.hidden || []).map(ren),
    start: ren(p.start ?? ""),
  };
  const order = (p.order || []).filter((v, i, a) => VIEWS.includes(v) && a.indexOf(v) === i);
  VIEWS.forEach((v) => {
    if (!order.includes(v)) order.push(v);
  });
  return {
    order,
    hidden: (p.hidden || []).filter((v) => VIEWS.includes(v)),
    start: p.start && VIEWS.includes(p.start) ? p.start : "Wheel",
  };
}

const strings = (v: unknown): string[] | undefined =>
  Array.isArray(v) ? v.filter((x) => typeof x === "string") : undefined;

/** Stored preferences of an unexpected shape count as none. */
function readTabPrefs(v: unknown): Partial<TabPrefs> | null {
  if (!isRecord(v)) return null;
  const order = strings(v.order);
  const hidden = strings(v.hidden);
  if ((v.order && !order) || (v.hidden && !hidden)) return null;
  return { order, hidden, start: typeof v.start === "string" ? v.start : undefined };
}

export function loadTabPrefs(): TabPrefs {
  try {
    const raw = localStorage.getItem(TABS_KEY);
    if (!raw && TOUCH_FIRST)
      return normaliseTabPrefs({
        hidden: VIEWS.filter((v) => v !== "Wheel" && v !== "Ideas"),
        start: "Wheel",
      });
    return normaliseTabPrefs(readTabPrefs(parseJson(raw || "null")));
  } catch {
    return normaliseTabPrefs(null);
  }
}

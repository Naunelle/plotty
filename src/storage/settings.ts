/* Small view settings, each kept under its own key. A browser that blocks storage uses the defaults. */
import { isRecord, parseJson } from "./json.ts";
import { loadTabPrefs, normaliseTabPrefs, TABS_KEY } from "./preferences.ts";

interface SettingFormat<T> {
  read: (saved: string | null) => T;
  /** What to keep. Null means nothing, so that the default comes back. */
  write: (value: T) => string | null;
}

export class Setting<T> {
  private readonly key: string;
  private readonly format: SettingFormat<T>;

  constructor(key: string, format: SettingFormat<T>) {
    this.key = key;
    this.format = format;
  }

  load(): T {
    try {
      return this.format.read(localStorage.getItem(this.key));
    } catch {
      return this.format.read(null);
    }
  }

  save(value: T): void {
    const text = this.format.write(value);
    try {
      if (text === null) localStorage.removeItem(this.key);
      else localStorage.setItem(this.key, text);
    } catch {
      // The setting still applies until the page is closed.
    }
  }
}

function readIds(saved: string | null): string[] {
  const ids = parseJson(saved ?? "[]");
  return Array.isArray(ids) ? ids.filter((id) => typeof id === "string") : [];
}

/** Ids of any kind, none to begin with. */
const idsFormat: SettingFormat<string[]> = {
  read: readIds,
  write: (ids) => (ids.length ? JSON.stringify(ids) : null),
};

/** A switch that is off until it is turned on. */
const switchFormat: SettingFormat<boolean> = {
  read: (saved) => saved === "1",
  write: (on) => (on ? "1" : "0"),
};

/** Numbers by name, or null when any is missing or none were kept. */
function numbersFormat<K extends string>(
  names: readonly K[],
): SettingFormat<Record<K, number> | null> {
  const isWhole = (kept: unknown): kept is Record<K, number> =>
    isRecord(kept) && names.every((name) => Number.isFinite(kept[name]));
  return {
    read: (saved) => {
      const kept = parseJson(saved ?? "null");
      return isWhole(kept) ? kept : null;
    },
    write: (numbers) => numbers && JSON.stringify(numbers),
  };
}

const CORNER = ["left", "top"] as const;

export const fullWidthSetting = new Setting("storyshape:fullwidth", {
  read: (saved) => saved !== "0",
  write: (full) => (full ? "1" : "0"),
});

export const tipsSeenSetting = new Setting("storyshape:tips-seen", idsFormat);

/** The chapters that are folded in the Detail of Scenes. */
export const detailFoldsSetting = new Setting("storyshape:detailfold", idsFormat);

export const lookSetting = new Setting("storyshape:look", {
  read: (saved) => saved ?? "",
  write: (id) => id,
});

export const tabsSetting = new Setting(TABS_KEY, {
  read: () => loadTabPrefs(),
  write: (prefs) => JSON.stringify(normaliseTabPrefs(prefs)),
});

/** Whether the Colours window is open, and where it was left. */
export const coloursOpenSetting = new Setting("storyshape:palettefloat", switchFormat);
export const coloursPlaceSetting = new Setting("storyshape:palettefloatpos", numbersFormat(CORNER));

/** Whether text toolbars keep a few colours on show. */
export const colourStripSetting = new Setting("storyshape:colourstrip", switchFormat);

export const stampsPlaceSetting = new Setting("storyshape:stampfloatpos", numbersFormat(CORNER));

/** Where the Edit scene window was left, and its size. */
export const sceneWindowSetting = new Setting(
  "storyshape:scenefloatgeom",
  numbersFormat(["x", "y", "w", "h"]),
);

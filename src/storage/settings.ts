/* Small view settings, each kept under its own key. A browser that blocks storage uses the defaults. */
import type { DockSide, DockSides } from "../model/dockSides.ts";
import { isRecord, parseJson } from "./json.ts";
import { loadTabPrefs, normaliseTabPrefs, TABS_KEY } from "./preferences.ts";

interface SettingFormat<T> {
  read: (saved: string | null) => T;
  /** What to keep. Null means nothing, so that the default comes back. */
  write: (value: T) => string | null;
}

interface Limits {
  min: number;
  max: number;
  start: number;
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

/** A switch that starts on or off, and is kept as a word. */
const onOffFormat = (start: "on" | "off"): SettingFormat<boolean> => ({
  read: (saved) => (saved ?? start) === "on",
  write: (on) => (on ? "on" : "off"),
});

/** A whole number within limits. Anything else gives the number to start with. */
const numberFormat = ({ min, max, start }: Limits): SettingFormat<number> => ({
  read: (saved) => {
    const kept = Number.parseInt(saved ?? "", 10);
    return kept >= min && kept <= max ? kept : start;
  },
  write: String,
});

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

/** The chapters that are folded in the list of Text, and how wide the list is. */
export const textFoldsSetting = new Setting("storyshape:textfold", idsFormat);
export const TEXT_LIST_WIDTH = { min: 180, max: 800, start: 300 };
export const textListWidthSetting = new Setting(
  "storyshape:textcolw",
  numberFormat(TEXT_LIST_WIDTH),
);

/** The names that the original saves for the two sides. */
const MODE_NAMES: Record<DockSide, string> = { right: "side", bottom: "drawer" };
const sideOf = (mode: unknown): DockSide => (mode === MODE_NAMES.bottom ? "bottom" : "right");

const sideFormat: SettingFormat<"right" | "bottom"> = {
  read: (saved) => (/"find":\s*"bottom"/.test(saved ?? "") ? "bottom" : "right"),
  write: (find) => JSON.stringify({ find }),
};

/** Where Find & replace is, and its size there. */
export const findSideSetting = new Setting("storyshape:panelsides", sideFormat);
export const FIND_WIDTH = { min: 280, max: 900, start: 350 };
export const findWidthSetting = new Setting("storyshape:findw", numberFormat(FIND_WIDTH));
export const FIND_HEIGHT = { min: 150, max: 1200, start: 320 };
export const findHeightSetting = new Setting("storyshape:bottomh", numberFormat(FIND_HEIGHT));

const sidesFormat: SettingFormat<DockSides> = {
  read: (saved) => {
    const kept = parseJson(saved ?? "null");
    const { def, locks } = isRecord(kept) ? kept : {};
    return {
      shared: sideOf(def),
      locked: Object.fromEntries(
        Object.entries(isRecord(locks) ? locks : {}).map(([view, mode]) => [view, sideOf(mode)]),
      ),
    };
  },
  write: ({ shared, locked }) =>
    JSON.stringify({
      def: MODE_NAMES[shared],
      locks: Object.fromEntries(
        Object.entries(locked).map(([view, side]) => [view, MODE_NAMES[side]]),
      ),
    }),
};

/** Whether the panel with a scene's text is open, where each view has it, and its size. */
export const textPanelOpenSetting = new Setting("storyshape:wheeltextopen", onOffFormat("off"));
export const textPanelSidesSetting = new Setting("storyshape:panelmode", sidesFormat);
export const TEXT_PANEL_WIDTH = { min: 10, max: 2000, start: 560 };
export const textPanelWidthSetting = new Setting(
  "storyshape:textpanelw",
  numberFormat(TEXT_PANEL_WIDTH),
);
export const TEXT_PANEL_HEIGHT = { min: 10, max: 1200, start: 420 };
export const textPanelHeightSetting = new Setting(
  "storyshape:textpanelh",
  numberFormat(TEXT_PANEL_HEIGHT),
);

/** Whether typed quotes and dashes become curly quotes and long dashes. */
export const smartQuotesSetting = new Setting("storyshape:smartquotes", onOffFormat("on"));

/** Whether the notes beside a scene's text are open, and which of them show. */
export const notesOpenSetting = new Setting("storyshape:critiqueopen", onOffFormat("off"));
export const notesFilterSetting = new Setting("storyshape:notesfilter", {
  read: (saved) => saved ?? "all",
  write: (id) => id,
});
export const noteTagsSetting = new Setting("storyshape:notetags", idsFormat);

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

/** Where the window for one thread was left. */
export const threadPlaceSetting = new Setting("storyshape:threadwinpos", numbersFormat(CORNER));

const BOX = ["x", "y", "w", "h"] as const;

/** Where the Edit scene window was left, and its size. */
export const sceneWindowSetting = new Setting("storyshape:scenefloatgeom", numbersFormat(BOX));

/** Whether the Jotter is open, where it was left, and whether only its title shows. */
export const jotterOpenSetting = new Setting("storyshape:notesopen", onOffFormat("off"));
export const jotterBoxSetting = new Setting("storyshape:scratchpadgeom", {
  read: (saved) => {
    const box = numbersFormat(BOX).read(saved);
    return box && { ...box, collapsed: /"collapsed":\s*true/.test(saved ?? "") };
  },
  write: (box: (Record<(typeof BOX)[number], number> & { collapsed: boolean }) | null) =>
    box && JSON.stringify(box),
});

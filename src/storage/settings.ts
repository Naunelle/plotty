/* Small view settings, each kept under its own key. A browser that blocks storage uses the defaults. */
import { parseJson } from "./json.ts";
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

export const fullWidthSetting = new Setting("storyshape:fullwidth", {
  read: (saved) => saved !== "0",
  write: (full) => (full ? "1" : "0"),
});

export const tipsSeenSetting = new Setting("storyshape:tips-seen", {
  read: readIds,
  write: (ids) => (ids.length ? JSON.stringify(ids) : null),
});

export const lookSetting = new Setting("storyshape:look", {
  read: (saved) => saved ?? "",
  write: (id) => id,
});

export const tabsSetting = new Setting(TABS_KEY, {
  read: () => loadTabPrefs(),
  write: (prefs) => JSON.stringify(normaliseTabPrefs(prefs)),
});

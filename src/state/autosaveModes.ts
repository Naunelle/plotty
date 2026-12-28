import {
  AUTOSAVE_MODE_KEY,
  AUTOSAVE_OFF_KEY,
  storeFor,
  writeAutosave,
} from "../storage/autosave.ts";
import { Setting } from "../storage/settings.ts";

export interface AutosaveMode {
  id: string;
  label: string;
  note: string;
  /** Shown before the first save, and after each one. */
  waiting: string;
  saved: (time: string) => string;
  /** Keeps a copy. Without it, nothing is stored. */
  write?: (title: string | undefined, md: string) => void;
  /** Where the copy is still found after the tab is closed, so that leaving loses nothing. */
  outlivesTab: boolean;
}

const inBrowser: AutosaveMode = {
  id: "on",
  label: "Save in this browser",
  note: "Kept on this device until you delete it. Survives closing the tab and restarting the computer.",
  waiting: "autosave on",
  saved: (time) => `autosaved ${time}`,
  write: (title, md) => writeAutosave(title, md, "on"),
  outlivesTab: true,
};

export const thisTabOnly: AutosaveMode = {
  id: "session",
  label: "This tab only",
  note: "Kept only while this tab stays open. It survives a refresh, and is gone when you close the tab. Best on a shared computer.",
  waiting: "autosave: this tab only",
  saved: (time) => `autosaved ${time} (this tab only)`,
  write: (title, md) => writeAutosave(title, md, "session"),
  outlivesTab: false,
};

export const autosaveOff: AutosaveMode = {
  id: "off",
  label: "Off",
  note: "Nothing is stored. Export a .md file to keep your work.",
  waiting: "autosave off",
  saved: () => "autosave off",
  outlivesTab: false,
};

export const AUTOSAVE_MODES = [inBrowser, thisTabOnly, autosaveOff];

/** Until a mode is chosen: off if an older version was told so, and this tab if that's all there is. */
function defaultMode(): AutosaveMode {
  const store = storeFor("local");
  if (!store) return thisTabOnly;
  return store.getItem(AUTOSAVE_OFF_KEY) === "1" ? autosaveOff : inBrowser;
}

export const autosaveSetting = new Setting<AutosaveMode>(AUTOSAVE_MODE_KEY, {
  read: (saved) => AUTOSAVE_MODES.find((mode) => mode.id === saved) ?? defaultMode(),
  write: (mode) => mode.id,
});

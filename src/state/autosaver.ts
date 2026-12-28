import { AUTOSAVE_PREFIX, clearAutosaves, dropAutosaveKey } from "../storage/autosave.ts";
import { autosaveSetting, type AutosaveMode } from "./autosaveModes.ts";

interface AutosaverConfig {
  /** The story as it is now. */
  read: () => { title?: string; md: string };
  delayMs: number;
  /** Called after an autosave that the timer started. */
  onSaved: () => void;
}

export interface AutosaveStatus {
  mode: AutosaveMode;
  ok: boolean;
  savedAt: number | null;
}

/** Keeps a copy of the story in the browser, a moment after the last change. */
export class Autosaver {
  readonly #config: AutosaverConfig;
  readonly #startMd: string;
  #status: AutosaveStatus = { mode: autosaveSetting.load(), ok: true, savedAt: null };
  #savedMd: string | null = null;
  #timer: ReturnType<typeof setTimeout> | undefined;
  /** The copy that belongs to this story, which moves when the story is renamed. */
  #key: string | null = null;
  #renamed = false;

  constructor(config: AutosaverConfig) {
    this.#config = config;
    this.#startMd = config.read().md;
  }

  get status(): AutosaveStatus {
    return this.#status;
  }

  /** Saves soon. Every call starts the wait again. */
  schedule(): void {
    clearTimeout(this.#timer);
    if (this.#isUntouched()) return;
    this.#timer = setTimeout(() => {
      this.#save();
      this.#config.onSaved();
    }, this.#config.delayMs);
  }

  /** Saves at once if anything is waiting. For when the page is about to go away. */
  flush(): void {
    if (this.#isUntouched() || this.#config.read().md === this.#savedMd) return;
    clearTimeout(this.#timer);
    this.#save();
  }

  setMode(mode: AutosaveMode): void {
    this.#status = { mode, ok: true, savedAt: null };
    autosaveSetting.save(mode);
    this.schedule();
  }

  deleteCopies(): void {
    clearAutosaves();
    this.#status = { ...this.#status, ok: true, savedAt: null };
  }

  /** The writer changed the title, so the copy under the old title should go. */
  noteRenamed(): void {
    this.#renamed = true;
  }

  /** From now on this is another story, with this copy or with none yet. */
  startCopy(key: string | null): void {
    this.#key = key;
    this.#renamed = false;
  }

  /** Whether closing the tab keeps a copy. */
  get isSafeToClose(): boolean {
    return this.#status.mode.outlivesTab && this.#status.ok;
  }

  #isUntouched(): boolean {
    return this.#savedMd === null && this.#config.read().md === this.#startMd;
  }

  #save(): void {
    const { mode } = this.#status;
    if (!mode.write) return;
    const { title, md } = this.#config.read();
    try {
      mode.write(title, md);
    } catch {
      this.#status = { mode, ok: false, savedAt: null };
      return;
    }
    const key = AUTOSAVE_PREFIX + (title || "Untitled");
    if (this.#renamed && this.#key && this.#key !== key) dropAutosaveKey(this.#key);
    this.startCopy(key);
    this.#savedMd = md;
    this.#status = { mode, ok: true, savedAt: Date.now() };
  }
}

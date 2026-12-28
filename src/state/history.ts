interface HistoryConfig {
  /** How many steps can be undone. */
  limit: number;
  /** Changes closer together than this are undone as one step. */
  groupMs: number;
}

/** A value, with the values it had before and the ones that were undone. */
export class History<T> {
  readonly #config: HistoryConfig;
  #past: T[] = [];
  #future: T[] = [];
  #lastChangeAt = -Infinity;
  #current: T;

  constructor(start: T, config: HistoryConfig) {
    this.#current = start;
    this.#config = config;
  }

  get current(): T {
    return this.#current;
  }

  get canUndo(): boolean {
    return this.#past.length > 0;
  }

  get canRedo(): boolean {
    return this.#future.length > 0;
  }

  record(next: T): void {
    const now = Date.now();
    if (!this.canUndo || now - this.#lastChangeAt > this.#config.groupMs) {
      this.#past = [...this.#past, this.#current].slice(-this.#config.limit);
    }
    this.#lastChangeAt = now;
    this.#future = [];
    this.#current = next;
  }

  undo(): void {
    this.#step(this.#past, this.#future);
  }

  redo(): void {
    this.#step(this.#future, this.#past);
  }

  #step(from: T[], to: T[]): void {
    if (from.length === 0) return;
    to.push(this.#current);
    this.#current = from.splice(-1)[0];
    // The next change is a step of its own.
    this.#lastChangeAt = -Infinity;
  }
}

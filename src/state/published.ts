/** Lets screens follow a value that is worked out again after every change. */
export class Published<T> {
  readonly #take: () => T;
  readonly #listeners = new Set<() => void>();
  #current: T;

  constructor(take: () => T) {
    this.#take = take;
    this.#current = take();
  }

  readonly get = (): T => this.#current;

  readonly subscribe = (listener: () => void): (() => void) => {
    this.#listeners.add(listener);
    return () => this.#listeners.delete(listener);
  };

  publish(): void {
    this.#current = this.#take();
    this.#listeners.forEach((listener) => listener());
  }
}

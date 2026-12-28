/*
 * The base of every domain class. Entities hold plain data and never change:
 * every change makes a new entity. Behaviour lives in traits, which work on any
 * entity that has the fields they need.
 */

/** What a trait sees of its entity: the fields it needs, and a way to change them. */
export interface Host<Fields, Self> {
  readonly data: Readonly<Fields>;
  with(patch: Partial<Fields>): Self;
}

export abstract class Entity<Data extends object> {
  readonly data: Readonly<Data>;

  constructor(data: Readonly<Data>) {
    this.data = data;
  }

  /** The same entity with some fields changed. When nothing differs, the entity itself. */
  with(patch: Partial<Data>): this {
    let differs = false;
    for (const key in patch) differs ||= !Object.is(patch[key], this.data[key]);
    if (!differs) return this;
    // TypeScript types `constructor` as a plain Function. Every entity is made
    // from its data alone, so this is safe, and it's the only place that needs it.
    // oxlint-disable-next-line typescript/no-unsafe-type-assertion
    const Class = this.constructor as new (data: Readonly<Data>) => this;
    return new Class({ ...this.data, ...patch });
  }
}

export abstract class Trait<Fields, Self> {
  protected readonly host: Host<Fields, Self>;

  constructor(host: Host<Fields, Self>) {
    this.host = host;
  }

  protected get data(): Readonly<Fields> {
    return this.host.data;
  }

  protected unchanged(): Self {
    return this.host.with({});
  }
}

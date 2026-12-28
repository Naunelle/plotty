/* The untouched scenes a new chapter starts with. */
import { isStarter } from "../cards.ts";
import { Trait } from "../entity.ts";
import { filterKept } from "../lists.ts";
import type { Card } from "../types.ts";

export class StarterScenes<Self> extends Trait<{ cards: Card[] }, Self> {
  ids(): string[] {
    return this.data.cards.filter(isStarter).map((c) => c.id);
  }

  /** Removes them all, except any listed here. */
  remove(keep: string[] = []): Self {
    return this.host.with({
      cards: filterKept(this.data.cards, (c) => !isStarter(c) || keep.includes(c.id)),
    });
  }
}

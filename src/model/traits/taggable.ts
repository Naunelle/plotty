/* Something that tags, threads and labels can be attached to. */
import { Trait } from "../entity.ts";
import { uid } from "../id.ts";
import { filterKept, mapKept } from "../lists.ts";
import type { CardTag } from "../types.ts";

export type TagTest = (tag: CardTag) => boolean;

/** A link to an entry in the tag library. */
export const linkTo =
  (tagId: string): TagTest =>
  (t) =>
    t.type === "TagLink" && t.tagId === tagId;

/** A link to a thread, by the thread's name. */
export const inThread =
  (name: string): TagTest =>
  (t) =>
    t.type === "Thread" && (t.note ?? "") === name;

export class Taggable<Self> extends Trait<{ tags: CardTag[] }, Self> {
  has(test: TagTest): boolean {
    return this.data.tags.some(test);
  }

  add(tag: Omit<CardTag, "id">): Self {
    return this.host.with({ tags: [...this.data.tags, { id: uid(), ...tag }] });
  }

  remove(test: TagTest): Self {
    return this.host.with({ tags: filterKept(this.data.tags, (t) => !test(t)) });
  }

  change(test: TagTest, change: (tag: CardTag) => CardTag): Self {
    return this.host.with({ tags: mapKept(this.data.tags, (t) => (test(t) ? change(t) : t)) });
  }
}

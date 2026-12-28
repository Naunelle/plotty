/* Notes attached to passages of a text. A note can belong to a thread. */
import { Trait } from "../entity.ts";
import { filterKept, mapKept } from "../lists.ts";
import type { Critique } from "../types.ts";

export class PassageNotes<Self> extends Trait<{ critique?: Critique[] }, Self> {
  mention(thread: string): boolean {
    return (this.data.critique ?? []).some((n) => n.thread === thread);
  }

  find(id: string): Critique | undefined {
    return this.data.critique?.find((n) => n.id === id);
  }

  add(note: Critique): Self {
    return this.host.with({ critique: [...(this.data.critique ?? []), note] });
  }

  change(id: string, patch: Partial<Omit<Critique, "id">>): Self {
    const notes = this.data.critique;
    if (!notes) return this.unchanged();
    return this.host.with({
      critique: mapKept(notes, (n) => (n.id === id ? { ...n, ...patch } : n)),
    });
  }

  remove(id: string): Self {
    const notes = this.data.critique;
    if (!notes) return this.unchanged();
    return this.host.with({ critique: filterKept(notes, (n) => n.id !== id) });
  }

  /** Moves notes from one thread to another, or to none with "". */
  moveThread(from: string, to: string): Self {
    const notes = this.data.critique;
    if (!notes) return this.unchanged();
    return this.host.with({
      critique: mapKept(notes, (n) => (n.thread === from ? { ...n, thread: to } : n)),
    });
  }
}

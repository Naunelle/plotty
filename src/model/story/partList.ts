/* Parts: named groups of chapters. */
import { Trait } from "../entity.ts";
import { filterKept, mapKept, withoutKey } from "../lists.ts";
import { Part } from "../part.ts";
import type { Part as PartData, StoryState } from "../types.ts";

export class PartList<Self> extends Trait<Pick<StoryState, "parts" | "partNotes">, Self> {
  private all(): PartData[] {
    return this.data.parts ?? [];
  }

  add(part: PartData): Self {
    return this.host.with({ parts: [...this.all(), part] });
  }

  rename(id: string, name: string): Self {
    return this.host.with({
      parts: mapKept(this.all(), (p) => (p.id === id ? new Part(p).name.rename(name).data : p)),
    });
  }

  /** Deletes a part and its note. Its chapters stay. */
  delete(id: string): Self {
    return this.host.with({
      parts: filterKept(this.all(), (p) => p.id !== id),
      partNotes: withoutKey(this.data.partNotes, id),
    });
  }
}

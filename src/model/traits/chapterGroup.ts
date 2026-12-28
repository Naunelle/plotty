import { Trait } from "../entity.ts";
import { filterKept } from "../lists.ts";

export class ChapterGroup<Self> extends Trait<{ chapterIds: string[] }, Self> {
  isEmpty(): boolean {
    return this.data.chapterIds.length === 0;
  }

  remove(chapterId: string): Self {
    return this.host.with({ chapterIds: filterKept(this.data.chapterIds, (x) => x !== chapterId) });
  }
}

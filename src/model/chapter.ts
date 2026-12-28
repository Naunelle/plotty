import { Entity } from "./entity.ts";
import { Titled } from "./traits/titled.ts";
import type { Chapter as ChapterData } from "./types.ts";

export class Chapter extends Entity<ChapterData> {
  readonly title = new Titled<Chapter>(this);
}

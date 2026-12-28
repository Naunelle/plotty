import { Entity } from "./entity.ts";
import { ChapterGroup } from "./traits/chapterGroup.ts";
import { Named } from "./traits/named.ts";
import type { Part as PartData } from "./types.ts";

export class Part extends Entity<PartData> {
  readonly name = new Named<Part>(this);
  readonly chapters = new ChapterGroup<Part>(this);
}

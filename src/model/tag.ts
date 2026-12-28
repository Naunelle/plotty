import { Entity } from "./entity.ts";
import { Aliased } from "./traits/aliased.ts";
import type { TagData } from "./types.ts";

/** What can be done with a word that may mean several tags. */
export const TAG_REF_MODES: readonly string[] = ["ignore", "review", "assign"];

/** Names that differ only in case or outer spaces are the same name. */
export const tagKey = (name: string | null | undefined): string =>
  (name || "").trim().toLowerCase();

export class Tag extends Entity<TagData> {
  readonly names = new Aliased<Tag>(this, { key: tagKey });
}

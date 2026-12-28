import type { Card, CardTag, TagData } from "../../model/types.ts";

/** The tags of a scene, each with its link. A link to a tag that is gone is left out. */
export const tagLinksOf = (
  { tags }: Card,
  tagLib: TagData[] = [],
): { link: CardTag; tag: TagData }[] =>
  tags.flatMap((link) => {
    const tag = link.type === "TagLink" && tagLib.find((t) => t.id === link.tagId);
    return tag ? [{ link, tag }] : [];
  });

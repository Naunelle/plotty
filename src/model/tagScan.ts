/* What a scan of the whole story says about its tags. */
import { tagKey } from "./tag.ts";
import type { ProjectScan } from "./types.ts";

/** A name, and how often it is used. */
interface NameUse {
  form: string;
  count: number;
}

/** A scene that names a tag it doesn't have, with the name it uses most. */
export interface UntaggedScene extends NameUse {
  tagId: string;
  sceneId: string;
}

/** A name that belongs to several tags. */
export interface SharedName {
  text: string;
  tagIds: string[];
  sceneIds: string[];
}

/** The name of a tag that a scene uses most. */
export function mostUsedName(
  { perScene }: ProjectScan,
  sceneId: string,
  tagId: string,
): NameUse | null {
  // The names of one tag are sorted by how often they are used.
  const match = perScene[sceneId]?.matches.find((m) => m.tagId === tagId);
  return match ? { form: match.form, count: match.count } : null;
}

/** How often a name of a tag is used in the whole story. */
export function timesUsed({ tags }: ProjectScan, tagId: string, name: string): number {
  const forms = Object.entries(tags[tagId]?.forms ?? {});
  return forms.find(([form]) => tagKey(form) === tagKey(name))?.[1] ?? 0;
}

/** The scenes that name these tags without having them, tag by tag, in the order the scenes are given. */
export function untaggedScenes(
  scan: ProjectScan,
  tagIds: string[],
  sceneIds: string[],
): UntaggedScene[] {
  return tagIds.flatMap((tagId) => {
    const untagged = new Set(scan.tags[tagId]?.untaggedScenes);
    return sceneIds
      .filter((id) => untagged.has(id))
      .flatMap((sceneId) => {
        const name = mostUsedName(scan, sceneId, tagId);
        return name ? [{ tagId, sceneId, ...name }] : [];
      });
  });
}

/** The scenes that use this reference. */
export function scenesWithRef({ perScene }: ProjectScan, ref: string, sceneIds: string[]) {
  return sceneIds.filter((id) =>
    perScene[id]?.ambiguous.some((a) => a.kind === "ref" && tagKey(a.text) === tagKey(ref)),
  );
}

/** The names that belong to several tags, and the scenes that use them. */
export function sharedNames({ perScene }: ProjectScan, sceneIds: string[]): SharedName[] {
  const names = new Map<string, SharedName>();
  for (const sceneId of sceneIds)
    for (const { kind, text, candidateTagIds } of perScene[sceneId]?.ambiguous ?? []) {
      if (kind !== "shared") continue;
      const name = names.get(tagKey(text)) ?? { text, tagIds: candidateTagIds, sceneIds: [] };
      name.sceneIds.push(sceneId);
      names.set(tagKey(text), name);
    }
  return [...names.values()];
}

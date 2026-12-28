/* Words that may stand for several tags, and which tag they mean in each scene. */
import { Trait, type Host } from "../entity.ts";
import { tagKey } from "../tag.ts";
import type { StoryState, TagRef } from "../types.ts";

type HasReferences = Pick<StoryState, "tagRefs" | "tagRes">;

interface ReferenceConfig {
  /** What can be done with such a word. The first is the default. */
  modes: readonly string[];
}

export class TagReferences<Self> extends Trait<HasReferences, Self> {
  private readonly config: ReferenceConfig;

  constructor(host: Host<HasReferences, Self>, config: ReferenceConfig) {
    super(host);
    this.config = config;
  }

  /** Adds a word, or replaces what was set for it. */
  set(ref: { text: string; mode?: string; candidateTagIds?: string[] }): Self {
    const text = ref.text.trim();
    if (!text) return this.unchanged();
    const { modes } = this.config;
    const next: TagRef = {
      text,
      mode: modes.find((m) => m === ref.mode) ?? modes[0],
      candidateTagIds: ref.candidateTagIds ?? [],
    };
    const refs = this.data.tagRefs ?? [];
    const isSame = (r: TagRef) => tagKey(r.text) === tagKey(text);
    return this.host.with({
      tagRefs: refs.some(isSame) ? refs.map((r) => (isSame(r) ? next : r)) : [...refs, next],
    });
  }

  /** Says which tag a word means in one scene. */
  resolve(sceneId: string, ref: string, tagId: string): Self {
    const others = (this.data.tagRes ?? []).filter(
      (x) => x.sceneId !== sceneId || tagKey(x.ref) !== tagKey(ref),
    );
    return this.host.with({ tagRes: [...others, { sceneId, ref, tagId }] });
  }
}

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

  private get list(): TagRef[] {
    return this.data.tagRefs ?? [];
  }

  /** A word that is ignored and could mean no tag was only dismissed as a suggestion. */
  private isDismissed({ mode, candidateTagIds }: TagRef): boolean {
    return mode === this.config.modes[0] && !candidateTagIds.length;
  }

  /** The words that may mean several tags. */
  open(): TagRef[] {
    return this.list.filter((r) => !this.isDismissed(r));
  }

  /** The words that are no longer suggested as tags. */
  dismissed(): TagRef[] {
    return this.list.filter((r) => this.isDismissed(r));
  }

  /** The tag that a word means in one scene: "" for none of them, null if that isn't decided. */
  meaning(sceneId: string, ref: string): string | null {
    const decided = this.data.tagRes?.find(
      (x) => x.sceneId === sceneId && tagKey(x.ref) === tagKey(ref),
    );
    return decided?.tagId ?? null;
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
    const refs = this.list;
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

  /** Forgets a word and what was decided about it. Scenes keep the tags they got. */
  remove(text: string): Self {
    return this.host.with({
      tagRefs: this.list.filter((r) => tagKey(r.text) !== tagKey(text)),
      tagRes: (this.data.tagRes ?? []).filter((x) => tagKey(x.ref) !== tagKey(text)),
    });
  }
}

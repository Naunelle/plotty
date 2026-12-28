/* Replacing a tag's names throughout the story. */
import { mapDraftText } from "../drafts.ts";
import { Trait, type Host } from "../entity.ts";
import { changeScenes, type Scene } from "../scene.ts";
import { tagKey } from "../tag.ts";
import { linkTo } from "../traits/taggable.ts";
import type { Card } from "../types.ts";
import { wholeWords } from "../wholeWords.ts";
import type { TagSearch } from "./tagSearch.ts";

type HasCards = { cards: Card[] };
type Rewrite = (text: string) => string;

/** One of a scene's texts, as something that can be rewritten. */
export type RewriteIn = (scene: Scene, rewrite: Rewrite) => Scene;

export const inDraft: RewriteIn = (scene, rewrite) => scene.draft.revise(rewrite);
export const inSummary: RewriteIn = (scene, rewrite) =>
  scene.with({ text: mapDraftText(scene.data.text, rewrite) });

export type SceneTest = (scene: Scene) => boolean;

export const anyScene: SceneTest = () => true;
export const taggedWith =
  (tagId: string): SceneTest =>
  (scene) =>
    scene.tags.has(linkTo(tagId));

interface Replacement {
  tagId: string;
  /** The names to replace. */
  names: string[];
  by: string;
  /** Which scenes to change, and which of their texts. */
  scenes: SceneTest;
  texts: RewriteIn[];
}

export class TagReplacement<Self> extends Trait<HasCards, Self> {
  private readonly config: { search: Pick<TagSearch<unknown>, "forms"> };

  constructor(host: Host<HasCards, Self>, config: { search: Pick<TagSearch<unknown>, "forms"> }) {
    super(host);
    this.config = config;
  }

  /** Changes the chosen names in a text, but not where they are part of a longer known name. */
  rewriter(names: string[], replace: (match: string) => string): Rewrite {
    const chosen = new Set(names.map(tagKey));
    const known = [...this.config.search.forms().keys()];
    if (!known.length || !chosen.size) return (text) => text;
    const pattern = wholeWords(known);
    return (text) => text.replace(pattern, (m) => (chosen.has(tagKey(m)) ? replace(m) : m));
  }

  apply({ tagId, names, by, scenes, texts }: Replacement): Self {
    const chosen = new Set(names.map(tagKey));
    const rewrite = this.rewriter(names, () => by);
    return this.host.with({
      cards: changeScenes(this.data.cards, (scene) =>
        scenes(scene)
          ? texts
              .reduce((s, text) => text(s, rewrite), scene)
              .tags.change(
                (t) => linkTo(tagId)(t) && chosen.has(tagKey(t.anchor)),
                (t) => ({ ...t, anchor: by }),
              )
          : scene,
      ),
    });
  }
}

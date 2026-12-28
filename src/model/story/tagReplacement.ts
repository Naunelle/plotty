/* Replacing a tag's names throughout the story. */
import { mapDraftText } from "../drafts.ts";
import { Trait, type Host } from "../entity.ts";
import { Scene, changeScenes } from "../scene.ts";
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

/** Which scenes to look in, and which of their texts. */
interface Where {
  scenes: SceneTest;
  texts: RewriteIn[];
}

interface Replacement extends Where {
  tagId: string;
  /** The names to replace. */
  names: string[];
  by: string;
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

  /** How often these names would be replaced. */
  count(names: string[], { scenes, texts }: Where): number {
    let count = 0;
    const counting = this.rewriter(names, (match) => {
      count += 1;
      return match;
    });
    for (const card of this.data.cards) {
      const scene = new Scene(card);
      if (scenes(scene)) for (const text of texts) text(scene, counting);
    }
    return count;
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

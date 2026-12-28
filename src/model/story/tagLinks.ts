/* Which tags are attached to which scenes. */
import { Trait } from "../entity.ts";
import { changeScene } from "../scene.ts";
import { linkTo } from "../traits/taggable.ts";
import type { CardTag, StoryState } from "../types.ts";

/** The name in the text that a link stands for. A link without one is for the whole scene. */
const anchoredTo = (anchor: string): Pick<CardTag, "anchor"> =>
  anchor.trim() ? { anchor: anchor.trim() } : {};

export class TagLinks<Self> extends Trait<Pick<StoryState, "cards" | "tagLib">, Self> {
  /** Attaches a tag to a scene that doesn't have it yet. */
  add(cardId: string, tagId: string, details: Partial<CardTag> = {}): Self {
    if (!this.data.tagLib?.some((t) => t.id === tagId)) return this.unchanged();
    return this.host.with({
      cards: changeScene(this.data.cards, cardId, (scene) =>
        scene.tags.has(linkTo(tagId))
          ? scene
          : scene.tags.add({ type: "TagLink", tagId, ...details }),
      ),
    });
  }

  private change(cardId: string, linkId: string, change: (link: CardTag) => CardTag): Self {
    return this.host.with({
      cards: changeScene(this.data.cards, cardId, ({ tags }) =>
        tags.change((t) => t.id === linkId, change),
      ),
    });
  }

  comment(cardId: string, linkId: string, comment: string): Self {
    return this.change(cardId, linkId, (link) => ({ ...link, comment }));
  }

  anchor(cardId: string, linkId: string, anchor: string): Self {
    return this.change(cardId, linkId, ({ anchor: _before, ...link }) => ({
      ...link,
      ...anchoredTo(anchor),
    }));
  }

  remove(cardId: string, linkId: string): Self {
    return this.host.with({
      cards: changeScene(this.data.cards, cardId, ({ tags }) =>
        tags.remove((t) => t.id === linkId),
      ),
    });
  }
}

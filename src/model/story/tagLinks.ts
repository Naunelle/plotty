/* Which tags are attached to which scenes. */
import { Trait } from "../entity.ts";
import { changeScene } from "../scene.ts";
import { linkTo } from "../traits/taggable.ts";
import type { CardTag, StoryState } from "../types.ts";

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

  remove(cardId: string, linkId: string): Self {
    return this.host.with({
      cards: changeScene(this.data.cards, cardId, ({ tags }) =>
        tags.remove((t) => t.id === linkId),
      ),
    });
  }
}

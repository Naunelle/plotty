import { Entity } from "./entity.ts";
import { mapKept } from "./lists.ts";
import { Drafted } from "./traits/drafted.ts";
import { PassageNotes } from "./traits/passageNotes.ts";
import { Stickered } from "./traits/stickered.ts";
import { Taggable } from "./traits/taggable.ts";
import { Titled } from "./traits/titled.ts";
import type { Card } from "./types.ts";

export class Scene extends Entity<Card> {
  readonly title = new Titled<Scene>(this);
  readonly draft = new Drafted<Scene>(this);
  readonly tags = new Taggable<Scene>(this);
  readonly passageNotes = new PassageNotes<Scene>(this);
  readonly stickers = new Stickered<Scene>(this, { labelled: "t" });
}

/** Changes every scene. Scenes that stay the same keep their data object. */
export function changeScenes(cards: Card[], change: (scene: Scene) => Scene): Card[] {
  return mapKept(cards, (card) => change(new Scene(card)).data);
}

export function changeScene(cards: Card[], id: string, change: (scene: Scene) => Scene): Card[] {
  return changeScenes(cards, (scene) => (scene.data.id === id ? change(scene) : scene));
}

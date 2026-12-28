/* The story's ideas: on the board, set aside, or already used. */
import { blankCard } from "../cards.ts";
import { withWords } from "../drafts.ts";
import { Trait } from "../entity.ts";
import { Idea, blankIdea, summaryFrom, titleFrom } from "../idea.ts";
import type { Places } from "../ideaPlaces.ts";
import { filterKept, mapKept } from "../lists.ts";
import { changeScene } from "../scene.ts";
import type { Card, Chapter, IdeaData } from "../types.ts";

interface HasIdeas {
  ideas?: IdeaData[];
  cards: Card[];
  chapters: Chapter[];
}

export type IdeaStatus = "board" | "parked" | "used";

export class IdeaBoard<Self> extends Trait<HasIdeas, Self> {
  private get list(): IdeaData[] {
    return this.data.ideas ?? [];
  }

  all(status: IdeaStatus): IdeaData[] {
    return this.list.filter((idea) => idea.status === status);
  }

  /** The ideas with one of these ids that are on the board, in the order of the ids. */
  onBoard(ids: string[]): IdeaData[] {
    const board = new Map(this.all("board").map((idea) => [idea.id, idea]));
    return ids.flatMap((id) => board.get(id) ?? []);
  }

  add(idea: IdeaData): Self {
    return this.host.with({ ideas: [...this.list, idea] });
  }

  private changed(ids: string[], change: (idea: Idea) => Idea): IdeaData[] {
    return mapKept(this.list, (data) =>
      ids.includes(data.id) ? change(new Idea(data)).data : data,
    );
  }

  /** Makes the same change to each of these ideas. */
  change(ids: string[], change: (idea: Idea) => Idea): Self {
    return this.data.ideas
      ? this.host.with({ ideas: this.changed(ids, change) })
      : this.unchanged();
  }

  move(ids: string[], status: IdeaStatus): Self {
    return this.change(ids, (idea) => idea.with({ status }));
  }

  delete(ids: string[]): Self {
    return this.data.ideas
      ? this.host.with({ ideas: filterKept(this.list, ({ id }) => !ids.includes(id)) })
      : this.unchanged();
  }

  place(places: Places): Self {
    return this.change([...places.keys()], (idea) => idea.with(places.get(idea.data.id) ?? {}));
  }

  /** Puts these ideas first, in this order. */
  arrange(ids: string[]): Self {
    const first = this.onBoard(ids);
    const ideas = [...first, ...this.list.filter((idea) => !first.includes(idea))];
    return ideas.every((idea, i) => idea === this.list[i])
      ? this.unchanged()
      : this.host.with({ ideas });
  }

  /** Makes one idea of several, like the first one. The others are used up, and so is the first. */
  merge(ids: string[], mergedId: string): Self {
    const parts = this.onBoard(ids);
    if (parts.length < 2) return this.unchanged();
    const [first, ...others] = parts;
    const { type, x, y, ink, colour } = first;
    const text = parts.map((idea) => idea.text).filter(Boolean);
    const merged = new Idea(
      blankIdea({ id: mergedId, type, x, y, ink, colour, text: text.join("\n") }),
    ).sketch.overlay(others.map((idea) => idea.ink));
    const ideas = this.changed(
      parts.map((idea) => idea.id),
      (idea) => idea.with({ status: "used", note: "Merged" }),
    );
    return this.host.with({ ideas: ideas.toSpliced(this.list.indexOf(first), 0, merged.data) });
  }

  private used(id: string, note: string): IdeaData[] {
    return this.changed([id], (idea) => idea.with({ status: "used", note }));
  }

  /** Makes an unplaced scene of an idea, at the end of the last chapter. */
  toScene(id: string): Self {
    const [idea] = this.onBoard([id]);
    if (!idea) return this.unchanged();
    const title = titleFrom(idea.text);
    const chapterId = this.data.chapters.at(-1)?.id ?? null;
    const text = withWords("", summaryFrom(idea.text));
    const scene = blankCard({ title, text, chapterId });
    return this.host.with({
      cards: [...this.data.cards, scene],
      ideas: this.used(id, `New scene: ${title}`),
    });
  }

  /** Adds an idea's words to the end of a scene's summary. */
  addToScene(id: string, sceneId: string): Self {
    const { cards } = this.data;
    const [idea] = this.onBoard([id]);
    const scene = cards.find((c) => c.id === sceneId);
    if (!idea || !scene) return this.unchanged();
    const text = withWords(scene.text, idea.text);
    return this.host.with({
      cards: changeScene(cards, sceneId, (s) => s.with({ text })),
      ideas: this.used(id, `Added to ${scene.title || "scene"}`),
    });
  }
}

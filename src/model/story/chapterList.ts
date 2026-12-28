import { Chapter } from "../chapter.ts";
import { Trait, type Host } from "../entity.ts";
import { filterKept, mapKept, withoutKey } from "../lists.ts";
import { Part } from "../part.ts";
import type { Card, Chapter as ChapterData, StoryState } from "../types.ts";

type HasChapters = Pick<
  StoryState,
  "chapters" | "cards" | "parts" | "chapterNotes" | "chapterColors"
>;

interface ChapterListConfig {
  /** The scenes a new chapter starts with. */
  firstScenes: (chapterId: string) => Card[];
}

export class ChapterList<Self> extends Trait<HasChapters, Self> {
  private readonly config: ChapterListConfig;

  constructor(host: Host<HasChapters, Self>, config: ChapterListConfig) {
    super(host);
    this.config = config;
  }

  /** Adds a chapter at the end. */
  add(chapter: ChapterData): Self {
    return this.host.with({
      chapters: [...this.data.chapters, chapter],
      cards: [...this.data.cards, ...this.config.firstScenes(chapter.id)],
    });
  }

  rename(id: string, title: string): Self {
    return this.host.with({
      chapters: mapKept(this.data.chapters, (c) =>
        c.id === id ? new Chapter(c).title.rename(title).data : c,
      ),
    });
  }

  /** Gives chapters a colour, or takes it off them with null. */
  recolour(ids: string[], colour: string | null): Self {
    const others = ids.reduce(
      (colours, id) => withoutKey(colours, id),
      this.data.chapterColors ?? {},
    );
    const own = colour ? Object.fromEntries(ids.map((id) => [id, colour])) : {};
    return this.host.with({ chapterColors: { ...others, ...own } });
  }

  /** Moves the chapter at one position to another. */
  move(from: number, to: number): Self {
    const chapters = [...this.data.chapters];
    const moved = chapters.splice(from, 1);
    if (from < 0 || from === to || moved.length === 0) return this.unchanged();
    chapters.splice(to, 0, ...moved);
    return this.host.with({ chapters });
  }

  /** Deletes a chapter with its scenes and notes. A part left empty goes too. */
  delete(id: string): Self {
    const { chapters, cards, parts, chapterNotes } = this.data;
    return this.host.with({
      chapters: filterKept(chapters, (c) => c.id !== id),
      cards: filterKept(cards, (c) => c.chapterId !== id),
      parts: (parts ?? [])
        .map((p) => new Part(p).chapters.remove(id))
        .filter((p) => !p.chapters.isEmpty())
        .map((p) => p.data),
      chapterNotes: withoutKey(chapterNotes, id),
    });
  }
}

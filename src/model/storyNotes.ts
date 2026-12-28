/* The notes that aren't about a passage: on a scene, a chapter, a part and the whole book. */
import { scopeIds, scopeSingle } from "./cards.ts";
import type { Story } from "./story.ts";
import type { Card, Chapter, ChapterScope, Part, StoryState } from "./types.ts";

export interface StoryNote {
  /** What the note is about. */
  name: string;
  value: string;
  write: (story: Story, value: string) => Story;
}

const withNote = (notes: Record<string, string> | undefined, id: string, note: string) => ({
  ...notes,
  [id]: note,
});

const sceneNote = ({ id, title, notes }: Card): StoryNote => ({
  name: title || "Untitled",
  value: notes,
  write: (story, value) => story.scenes.change([id], (scene) => scene.with({ notes: value })),
});

export const chapterNote = ({ chapterNotes }: StoryState, { id, title }: Chapter): StoryNote => ({
  name: title || "Untitled chapter",
  value: chapterNotes?.[id] ?? "",
  write: (story, value) =>
    story.with({ chapterNotes: withNote(story.data.chapterNotes, id, value) }),
});

export const partNote = ({ partNotes }: StoryState, { id, name }: Part): StoryNote => ({
  name: name || "Untitled part",
  value: partNotes?.[id] ?? "",
  write: (story, value) => story.with({ partNotes: withNote(story.data.partNotes, id, value) }),
});

export const bookNote = ({ title, bookNotes }: StoryState): StoryNote => ({
  name: title || "Whole book",
  value: bookNotes ?? "",
  write: (story, value) => story.with({ bookNotes: value }),
});

export type NoteLevel = "scene" | "chapter" | "part" | "book";

export interface JotterPage extends StoryNote {
  level: NoteLevel;
  /** Differs from the key of any other page. */
  key: string;
}

/** The pages of the Jotter that apply now, with the one it opens on first. */
export function jotterPages(
  data: StoryState,
  { scene, scope }: { scene: Card | null; scope: ChapterScope },
): JotterPage[] {
  const pages: JotterPage[] = [];
  if (scene) pages.push({ level: "scene", key: `scene ${scene.id}`, ...sceneNote(scene) });

  const chosen = scopeIds(scope) ?? [];
  const part = data.parts?.find(
    ({ chapterIds }) =>
      chapterIds.length > 0 &&
      chapterIds.length === chosen.length &&
      chapterIds.every((id) => chosen.includes(id)),
  );
  if (part && !scene)
    pages.push({ level: "part", key: `part ${part.id}`, ...partNote(data, part) });

  const chapterId = scene?.chapterId ?? scopeSingle(scope);
  const chapter = data.chapters.find((ch) => ch.id === chapterId);
  if (chapter)
    pages.push({ level: "chapter", key: `chapter ${chapter.id}`, ...chapterNote(data, chapter) });

  pages.push({ level: "book", key: "book", ...bookNote(data) });
  return pages;
}

/* Every note in the story as one list: notes on the text, on threads and on tags. */
import { draftToText, orderNotesByText } from "./drafts.ts";
import { kindOf, type NoteKind } from "./sceneNotes.ts";
import { Story } from "./story.ts";
import type { Card, StoryState, TagData } from "./types.ts";

export interface ListedNote {
  id: string;
  kind: NoteKind;
  card: Card;
  /** The passage or the name that it is about, or "" for the whole scene. */
  quote: string;
  text: string;
  thread: string;
  /** The tag's name, which is "" when the tag is gone. */
  tag: string;
  tagId: string;
}

/** All notes, scene by scene in story order. */
export function allNotes(state: StoryState): ListedNote[] {
  const story = new Story(state);
  const plain = (html: string | undefined) => draftToText(html).trim();
  return story.order
    .sort(state.cards, (card) => card.id)
    .flatMap((card) => [
      ...orderNotesByText(card.critique, card.draft).map((note) => ({
        id: note.id,
        kind: kindOf(note),
        card,
        quote: note.quote,
        text: plain(note.text),
        thread: note.thread,
        tag: "",
        tagId: "",
      })),
      ...card.tags
        .filter((link) => link.type === "TagLink")
        .map(({ id, tagId = "", anchor = "", comment }) => ({
          id,
          kind: "tag" as const,
          card,
          quote: anchor,
          text: plain(comment),
          thread: "",
          tag: story.tags.find(tagId)?.name ?? "",
          tagId,
        })),
    ]);
}

/** Which notes to list. An empty list or text leaves nothing out. */
export interface NoteSearch {
  kinds: NoteKind[];
  chapterIds: string[];
  tagIds: string[];
  text: string;
}

export function findNotes(notes: ListedNote[], search: NoteSearch): ListedNote[] {
  const wanted = search.text.trim().toLowerCase();
  const allows = <T>(list: T[], value: T | null) =>
    !list.length || (value !== null && list.includes(value));
  return notes.filter(
    ({ kind, card, quote, text, thread, tag, tagId }) =>
      allows(search.kinds, kind) &&
      allows(search.chapterIds, card.chapterId) &&
      allows(search.tagIds, tagId) &&
      [text, quote, card.title, thread, tag].some((x) => x.toLowerCase().includes(wanted)),
  );
}

/** Groups notes by a name. Notes without one go last, and each group stays in story order. */
export const groupedBy =
  (nameOf: (note: ListedNote) => string) =>
  (notes: ListedNote[]): ListedNote[] =>
    notes.toSorted(
      (a, b) => Number(!nameOf(a)) - Number(!nameOf(b)) || nameOf(a).localeCompare(nameOf(b)),
    );

/** The tags that have notes, each once. */
export function tagsWithNotes(notes: ListedNote[], tags: TagData[] = []): TagData[] {
  const used = new Set(notes.map((n) => n.tagId));
  return tags.filter((t) => used.has(t.id));
}

/** Cuts a text at each place where the words are found. Every second part is a match. */
export function splitAtMatches(text: string, words: string): string[] {
  const wanted = words.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return wanted ? text.split(new RegExp(`(${wanted})`, "giu")) : [text];
}

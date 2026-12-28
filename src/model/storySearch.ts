/* Finding and replacing words anywhere in the story. */
import { draftPieces, mapDraftText } from "./drafts.ts";
import type { Story } from "./story.ts";
import type { Card } from "./types.ts";
import { wholeWords } from "./wholeWords.ts";

/** One text in the story, and how to put another in its place. */
interface Text {
  /** What it is, such as "Jotter". */
  label: string;
  /** The name of what it belongs to. */
  of: string;
  /** The scene it belongs to, if any. */
  cardId: string | null;
  value: string;
  kind: TextKind;
  write: (story: Story, value: string) => Story;
}

/** How to read and change a text, by how it is stored. */
interface TextKind {
  /** The words that a match can be in, with where each piece is in the whole. */
  read: (value: string) => { whole: string; pieces: { text: string; at: number }[] };
  change: (value: string, rewrite: (text: string) => string) => string;
}

const plain: TextKind = {
  read: (value) => ({ whole: value, pieces: [{ text: value, at: 0 }] }),
  change: (value, rewrite) => rewrite(value),
};

/** Formatting stays as it is, so a match is never partly inside it. */
const formatted: TextKind = { read: draftPieces, change: mapDraftText };

/** A kind of text to search in. */
export interface SearchPlace {
  id: string;
  label: string;
  texts: (story: Story) => Text[];
}

const sceneTexts =
  (label: string, texts: (card: Card) => Pick<Text, "value" | "kind" | "write">[]) =>
  (story: Story): Text[] =>
    story.order
      .sort(story.data.cards, (c) => c.id)
      .flatMap((card) =>
        texts(card).map((text) => ({
          ...text,
          label,
          of: card.title || "Untitled",
          cardId: card.id,
        })),
      );

const replaced = (names: string[], from: string, to: string) => [
  ...new Set(names.map((name) => (name === from ? to : name))),
];

/** A note that is kept by the id of what it belongs to. */
const withNote = (notes: Record<string, string> | undefined, id: string, note: string) => ({
  ...notes,
  [id]: note,
});

const isLabel = ({ type }: { type: string }) => type !== "Thread" && type !== "TagLink";

export const SEARCH_PLACES: SearchPlace[] = [
  {
    id: "titles",
    label: "Scene titles",
    texts: sceneTexts("Scene title", ({ id, title }) => [
      {
        value: title,
        kind: plain,
        write: (story, value) => story.scenes.change([id], (scene) => scene.title.rename(value)),
      },
    ]),
  },
  {
    id: "text",
    label: "Scene summaries",
    texts: sceneTexts("Scene summary", ({ id, text }) => [
      {
        value: text,
        kind: formatted,
        write: (story, value) => story.scenes.change([id], (scene) => scene.with({ text: value })),
      },
    ]),
  },
  {
    id: "drafts",
    label: "Scene text",
    texts: sceneTexts("Scene text", ({ id, draft = "" }) => [
      {
        value: draft,
        kind: formatted,
        write: (story, value) => story.scenes.change([id], (scene) => scene.draft.write(value)),
      },
    ]),
  },
  {
    id: "notes",
    label: "Jotter",
    texts: sceneTexts("Jotter", ({ id, notes }) => [
      {
        value: notes,
        kind: formatted,
        write: (story, value) => story.scenes.change([id], (scene) => scene.with({ notes: value })),
      },
    ]),
  },
  {
    id: "pnotes",
    label: "Notes on text",
    texts: sceneTexts("Note on text", ({ id, critique = [] }) =>
      critique.map((note) => ({
        value: note.text,
        kind: formatted,
        write: (story, value) =>
          story.scenes.change([id], (scene) => scene.passageNotes.change(note.id, { text: value })),
      })),
    ),
  },
  {
    id: "names",
    label: "Character & theme names",
    texts: (story) => [
      ...sceneTexts("Tag name", ({ id, tags }) =>
        tags.filter(isLabel).flatMap((tag) =>
          (["char", "note"] as const).map((field) => ({
            value: tag[field] ?? "",
            kind: plain,
            write: (now, value) =>
              now.scenes.change([id], (scene) =>
                scene.tags.change(
                  (t) => t.id === tag.id,
                  (t) => ({ ...t, [field]: value }),
                ),
              ),
          })),
        ),
      )(story),
      ...story.data.characters.map((name) => ({
        label: "Character name",
        of: "",
        cardId: null,
        value: name,
        kind: plain,
        write: (now: Story, value: string) =>
          now.with({ characters: replaced(now.data.characters, name, value) }),
      })),
      ...story.data.themes.map((name) => ({
        label: "Theme name",
        of: "",
        cardId: null,
        value: name,
        kind: plain,
        write: (now: Story, value: string) =>
          now.with({ themes: replaced(now.data.themes, name, value) }),
      })),
    ],
  },
  {
    id: "threads",
    label: "Thread names",
    texts: ({ data }) =>
      data.threads.map((name) => ({
        label: "Thread name",
        of: "",
        cardId: null,
        value: name,
        kind: plain,
        write: (story, value) => story.threads.renameOrMerge(name, value),
      })),
  },
  {
    id: "chapters",
    label: "Chapter & part titles",
    texts: ({ data }) => [
      ...data.chapters.map(({ id, title }) => ({
        label: "Chapter title",
        of: "",
        cardId: null,
        value: title,
        kind: plain,
        write: (story: Story, value: string) => story.chapters.rename(id, value),
      })),
      ...(data.parts ?? []).map(({ id, name }) => ({
        label: "Part title",
        of: "",
        cardId: null,
        value: name,
        kind: plain,
        write: (story: Story, value: string) => story.parts.rename(id, value),
      })),
    ],
  },
  {
    id: "bookNotes",
    label: "Chapter, part & book notes",
    texts: ({ data }) => [
      ...data.chapters.map(({ id, title }) => ({
        label: "Chapter note",
        of: title,
        cardId: null,
        value: data.chapterNotes?.[id] ?? "",
        kind: formatted,
        write: (story: Story, value: string) =>
          story.with({ chapterNotes: withNote(story.data.chapterNotes, id, value) }),
      })),
      ...(data.parts ?? []).map(({ id, name }) => ({
        label: "Part note",
        of: name,
        cardId: null,
        value: data.partNotes?.[id] ?? "",
        kind: formatted,
        write: (story: Story, value: string) =>
          story.with({ partNotes: withNote(story.data.partNotes, id, value) }),
      })),
      {
        label: "Book note",
        of: "",
        cardId: null,
        value: data.bookNotes ?? "",
        kind: formatted,
        write: (story: Story, value: string) => story.with({ bookNotes: value }),
      },
    ],
  },
  {
    id: "ideas",
    label: "Ideas",
    texts: ({ data }) =>
      (data.ideas ?? []).flatMap((idea) =>
        (["text", "note"] as const).map((field) => ({
          label: "Idea",
          of: "",
          cardId: null,
          value: idea[field],
          kind: plain,
          write: (story: Story, value: string) =>
            story.with({
              ideas: (story.data.ideas ?? []).map((i) =>
                i.id === idea.id ? { ...i, [field]: value } : i,
              ),
            }),
        })),
      ),
  },
];

interface Wanted {
  find: string;
  matchCase: boolean;
  wholeWord: boolean;
}

/** Matches what is looked for. Null when that is nothing. */
export function searchPattern({ find, matchCase, wholeWord }: Wanted): RegExp | null {
  if (!find) return null;
  const flags = matchCase ? "gu" : "giu";
  if (wholeWord) return wholeWords([find], flags);
  return new RegExp(find.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), flags);
}

export interface Match {
  text: Text;
  /** Which match it is in its text, counted from 0. */
  n: number;
  before: string;
  hit: string;
  after: string;
}

const CONTEXT = 30;

function matchesIn(text: Text, pattern: RegExp): Match[] {
  const { whole, pieces } = text.kind.read(text.value);
  return pieces
    .flatMap(({ text: words, at }) =>
      [...words.matchAll(pattern)].map((match) => ({ hit: match[0], start: at + match.index })),
    )
    .map(({ hit, start }, n) => {
      const end = start + hit.length;
      return {
        text,
        n,
        before: (start > CONTEXT ? "…" : "") + whole.slice(Math.max(0, start - CONTEXT), start),
        hit,
        after: whole.slice(end, end + CONTEXT) + (end + CONTEXT < whole.length ? "…" : ""),
      };
    });
}

/** The matches in one kind of text. */
export const findMatches = (story: Story, pattern: RegExp, place: SearchPlace): Match[] =>
  place.texts(story).flatMap((text) => (text.value ? matchesIn(text, pattern) : []));

/** Scene by scene in the order of the story, and then what belongs to no scene. */
export const inStoryOrder = (story: Story, matches: Match[]): Match[] =>
  story.order.sort(matches, ({ text }) => text.cardId ?? "");

/** Replaces one match, and leaves the others in the same text. */
export function replaceMatch(story: Story, { text, n }: Match, pattern: RegExp, by: string): Story {
  let seen = 0;
  const value = text.kind.change(text.value, (piece) =>
    piece.replace(pattern, (hit) => (seen++ === n ? by : hit)),
  );
  return text.write(story, value);
}

export const replaceMatches = (
  story: Story,
  pattern: RegExp,
  by: string,
  places: SearchPlace[],
): Story =>
  places
    .flatMap((place) => place.texts(story))
    .reduce((now, text) => {
      const value = text.kind.change(text.value, (piece) => piece.replace(pattern, () => by));
      return value === text.value ? now : text.write(now, value);
    }, story);

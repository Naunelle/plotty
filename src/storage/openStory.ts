import { isHtmlDraft } from "../model/drafts.ts";
import type { ParsedStory } from "../model/types.ts";
import { hasOldActs, markdownToCards } from "./markdown.ts";
import { sanitizeDraftHtml } from "./sanitize.ts";

/**
 * Text that looks like HTML is put into the page as HTML, so anything read from a
 * file is first reduced to what the editor itself can produce. Plain text is left
 * alone because it is escaped when it is shown.
 */
const clean = (text: string): string => (isHtmlDraft(text) ? sanitizeDraftHtml(text) : text);

const cleanAll = (notes: Record<string, string>): Record<string, string> =>
  Object.fromEntries(Object.entries(notes).map(([id, text]) => [id, clean(text)]));

export function sanitizeStory(story: ParsedStory): ParsedStory {
  return {
    ...story,
    bookNotes: clean(story.bookNotes),
    chapterNotes: cleanAll(story.chapterNotes),
    partNotes: cleanAll(story.partNotes),
    cards: story.cards.map((card) => ({
      ...card,
      text: clean(card.text),
      notes: clean(card.notes),
      ...(card.draft === undefined ? {} : { draft: clean(card.draft) }),
      ...(card.critique && { critique: card.critique.map((n) => ({ ...n, text: clean(n.text) })) }),
      tags: card.tags.map((tag) =>
        tag.comment === undefined ? tag : { ...tag, comment: clean(tag.comment) },
      ),
    })),
  };
}

/** Reads a story file. Returns null for files from before the current act structure. */
export function openStory(md: string): ParsedStory | null {
  return hasOldActs(md) ? null : sanitizeStory(markdownToCards(md));
}

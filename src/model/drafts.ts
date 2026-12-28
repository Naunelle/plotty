/* Scene text and notes are stored as plain text or as a small subset of HTML. */
import type { Critique } from "./types.ts";

export function isHtmlDraft(v: string | null | undefined): boolean {
  return /<\/?(p|b|i|u|br|mark|span|ul|ol|li)[\s>/]/i.test(v || "");
}

export function draftToText(v: string | null | undefined): string {
  if (!v) return "";
  if (!isHtmlDraft(v)) return v;
  return v
    .replace(/<\s*(br|\/p|\/div|\/?li|\/?ul|\/?ol)\s*\/?>/gi, " ")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

export function draftWords(t: string | null | undefined): number {
  const s = draftToText(t).trim();
  return s ? s.split(/\s+/).length : 0;
}

export function escHtml(s: string | null | undefined): string {
  return (s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

/** Words exactly as they were typed, also when they look like HTML. */
const plainToHtml = (words: string): string =>
  words
    .split(/\n{2,}/)
    .map((p) => "<p>" + escHtml(p).replace(/\n/g, "<br>") + "</p>")
    .join("");

export function draftToHtml(v: string | null | undefined): string {
  if (!v) return "";
  return isHtmlDraft(v) ? v : plainToHtml(v);
}

/** Adds words at the end. Formatting stays, and the words themselves are never read as HTML. */
export function withWords(draft: string, words: string): string {
  if (!words) return draft;
  if (isHtmlDraft(draft) || isHtmlDraft(words)) return draftToHtml(draft) + plainToHtml(words);
  return draft ? `${draft}\n${words}` : words;
}

const decoded = (html: string): string =>
  html
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");

/** The text as the reader sees it, and the pieces between its tags with where each one starts. */
export function draftPieces(draft: string): {
  whole: string;
  pieces: { text: string; at: number }[];
} {
  if (!isHtmlDraft(draft)) return { whole: draft, pieces: [{ text: draft, at: 0 }] };
  const pieces: { text: string; at: number }[] = [];
  let whole = "";
  for (const part of draft.split(/(<[^>]*>)/)) {
    if (part.startsWith("<")) {
      const isBreak = /^<(br|\/p|\/li|ul|ol)\b/i.test(part);
      if (isBreak && whole && !whole.endsWith(" ")) whole += " ";
    } else if (part) {
      pieces.push({ text: decoded(part), at: whole.length });
      whole += decoded(part);
    }
  }
  return { whole, pieces };
}

export function mapDraftText(draft: string, fn: (text: string) => string): string {
  if (!draft) return draft;
  if (!isHtmlDraft(draft)) return fn(draft);
  return draft
    .split(/(<[^>]*>)/)
    .map((seg) => (!seg || seg[0] === "<" ? seg : escHtml(fn(decoded(seg)))))
    .join("");
}

const markTag = (noteId: string) => `<mark data-n="${noteId}">`;

export const hasMark = (draft: string | null | undefined, noteId: string): boolean =>
  !!draft?.includes(markTag(noteId));

/** Takes a note's highlight off its words. A highlight inside another keeps its own end. */
export function withoutMark(draft: string, noteId: string): string {
  const open: string[] = [];
  return draft
    .split(/(<mark[^>]*>|<\/mark>)/)
    .filter((part) => {
      if (part.startsWith("<mark")) open.push(part);
      const ownTag = part === "</mark>" ? open.pop() : part;
      return ownTag !== markTag(noteId);
    })
    .join("");
}

export function orderNotesByText(
  notes: Critique[] | null | undefined,
  draft: string | null | undefined,
): Critique[] {
  const list = notes || [];
  if (list.length < 2) return list;
  const html = draft || "";
  const pos = (id: string) => {
    const i = html.indexOf('data-n="' + id + '"');
    return i < 0 ? Infinity : i;
  };
  return list
    .map((n, i) => ({ n, i, p: pos(n.id) }))
    .sort((a, b) => (a.p === b.p ? a.i - b.i : a.p < b.p ? -1 : 1))
    .map((x) => x.n);
}

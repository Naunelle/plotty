/* Scene text and notes are stored as plain text or as a small subset of HTML. */
import type { Critique, Card } from "./types.ts";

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

export function draftToHtml(v: string | null | undefined): string {
  if (!v) return "";
  if (isHtmlDraft(v)) return v;
  return v
    .split(/\n{2,}/)
    .map((p) => "<p>" + escHtml(p).replace(/\n/g, "<br>") + "</p>")
    .join("");
}

export function withDraft(card: Card, draft: string): Card {
  const w = draftWords(draft);
  if (w > 0) return { ...card, draft, words: w };
  return { ...card, draft, ...(draftWords(card.draft) > 0 ? { words: null } : {}) };
}

export function mapDraftText(draft: string, fn: (text: string) => string): string {
  if (!draft) return draft;
  if (!isHtmlDraft(draft)) return fn(draft);
  const dec = (s: string) =>
    s
      .replace(/&nbsp;/g, " ")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&amp;/g, "&");
  return draft
    .split(/(<[^>]*>)/)
    .map((seg) => (!seg || seg[0] === "<" ? seg : escHtml(fn(dec(seg)))))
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

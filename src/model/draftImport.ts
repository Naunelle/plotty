/* Matching sections of an imported manuscript to scenes. */
import type { Card, StoryState, DraftSection, SectionMatch } from "./types.ts";
import { GENERIC_PLACEHOLDER, starterCardIds } from "./cards.ts";
import { draftWords, escHtml, withDraft } from "./drafts.ts";
import { uid } from "./id.ts";

export function normTitle(t: string | null | undefined): string {
  return (t || "")
    .toLowerCase()
    .replace(/^\s*(?:(?:chapter|scene|part|section)\s*)?\d+\s*[.:)\-\u2013\u2014]?\s*/i, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function editDistance(a: string, b: string): number {
  const m = a.length,
    n = b.length;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++)
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[n];
}

export function titleSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  if (a === b) return 1;
  const ta = new Set(a.split(" ")),
    tb = new Set(b.split(" "));
  let inter = 0;
  ta.forEach((w) => {
    if (tb.has(w)) inter++;
  });
  const jacc = inter / (ta.size + tb.size - inter);
  const contain =
    (a.includes(b) || b.includes(a)) && Math.min(a.length, b.length) >= 5
      ? Math.max(0.65, Math.min(a.length, b.length) / Math.max(a.length, b.length))
      : 0;
  const lev = 1 - editDistance(a, b) / Math.max(a.length, b.length);
  return Math.max(jacc, contain, lev);
}

export function autoMatchSections(sections: { title: string }[], scenes: Card[]): SectionMatch[] {
  const used = new Set<string>();
  const result: (SectionMatch | null)[] = sections.map(() => null);
  const ns = sections.map((s) => normTitle(s.title));
  const nc = scenes.map((c) => normTitle(c.title));
  sections.forEach((_s, i) => {
    if (!ns[i]) return;
    const k = scenes.findIndex((c, j) => !used.has(c.id) && nc[j] === ns[i]);
    if (k >= 0) {
      used.add(scenes[k].id);
      result[i] = { target: scenes[k].id, status: "matched" };
    }
  });
  const pairs: { i: number; j: number; sc: number }[] = [];
  const starters = new Set(starterCardIds(scenes));
  sections.forEach((_s, i) => {
    if (result[i]) return;
    scenes.forEach((c, j) => {
      if (used.has(c.id) || starters.has(c.id)) return;
      const sc = titleSimilarity(ns[i], nc[j]);
      if (sc >= 0.6) pairs.push({ i, j, sc });
    });
  });
  pairs
    .sort((x, y) => y.sc - x.sc)
    .forEach(({ i, j }) => {
      if (result[i] || used.has(scenes[j].id)) return;
      used.add(scenes[j].id);
      result[i] = { target: scenes[j].id, status: "check" };
    });
  return result.map((r) => r || { target: "new", status: "new" });
}

/** Stand-ins, from Unicode's private range, that keep escaped marks from being read as styles. */
const ESCAPED_STAR = "\ue000";
const ESCAPED_UNDERSCORE = "\ue001";

export function mdToDraftHtml(text: string): string {
  const inline = (s: string) =>
    escHtml(s)
      .replace(/\\([*_])/g, (_m, c: string) => (c === "*" ? ESCAPED_STAR : ESCAPED_UNDERSCORE))
      .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
      .replace(/(^|[^*])\*(?![\s*])(.+?)\*(?!\*)/g, "$1<i>$2</i>")
      .replace(/(^|[\s(])_(?!\s)(.+?)_(?=[\s).,;:!?]|$)/g, "$1<i>$2</i>")
      .replaceAll(ESCAPED_STAR, "*")
      .replaceAll(ESCAPED_UNDERSCORE, "_");
  return (text || "")
    .replace(/\r\n?/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => "<p>" + inline(p).replace(/\n/g, "<br>") + "</p>")
    .join("");
}

export function parseDraftSections(raw: string): { title: string; text: string }[] {
  const out: { title: string; lines: string[] }[] = [];
  let cur: { title: string; lines: string[] } | null = null;
  (raw || "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .forEach((line) => {
      const m = line.match(/^#{1,6}\s+(.*?)\s*#*\s*$/);
      if (m) {
        cur = { title: m[1].trim(), lines: [] };
        out.push(cur);
      } else if (cur) (cur as { lines: string[] }).lines.push(line);
    });
  return out.map((sec) => ({ title: sec.title, text: sec.lines.join("\n").trim() }));
}

export function sectionsFromMarkdown(raw: string): DraftSection[] {
  return parseDraftSections(raw)
    .filter((s) => s.text.trim())
    .map((s) => {
      const html = mdToDraftHtml(s.text);
      return { title: s.title, html, words: draftWords(html) };
    });
}

export function reassign(assign: SectionMatch[], i: number, target: string): SectionMatch[] {
  return assign.map((a, j) => {
    if (j === i)
      return { target, status: target === "new" ? "new" : target === "skip" ? "skip" : "manual" };
    if (target !== "new" && target !== "skip" && a.target === target)
      return { target: "new", status: "new" };
    return a;
  });
}

export function applyScrivenerImport(
  st: StoryState,
  sections: DraftSection[],
  assign: SectionMatch[],
  rename?: boolean,
  removeStarters?: boolean,
  placement?: { mode: string; begin?: number; end?: number } | null,
): StoryState {
  const rows = sections
    .map((s, i) => ({ s, a: assign[i] }))
    .filter((r) => r.a && r.a.target !== "skip");
  const byTarget: Record<string, DraftSection> = {};
  rows.forEach((r) => {
    if (r.a.target !== "new") byTarget[r.a.target] = r.s;
  });
  const defCh = st.chapters[st.chapters.length - 1]?.id || null;
  const next = st.cards.map((c) => {
    const sec = byTarget[c.id];
    if (!sec) return c;
    const nc = withDraft(c, sec.html);
    return rename ? { ...nc, title: sec.title } : nc;
  });
  const newRows = rows.filter((r) => r.a.target === "new");
  const N = newRows.length;
  const spread = !!(placement && placement.mode === "acts");
  const nb = spread ? Math.round((N * (placement.begin || 0)) / 100) : 0;
  let ne = spread ? Math.round((N * (placement.end || 0)) / 100) : 0;
  if (nb + ne > N) ne = Math.max(0, N - nb);
  const adds = newRows.map((r) =>
    withDraft(
      {
        id: uid(),
        act: spread ? 1 : null,
        gapIndex: null,
        chapterId: defCh,
        title: r.s.title,
        text: "",
        notes: "",
        tags: [],
        placeholder: GENERIC_PLACEHOLDER,
        customColor: null,
        major: false,
      },
      r.s.html,
    ),
  );
  const drop = removeStarters
    ? new Set(starterCardIds(st.cards).filter((id) => !(id in byTarget)))
    : null;
  return { ...st, cards: [...(drop ? next.filter((c) => !drop.has(c.id)) : next), ...adds] };
}

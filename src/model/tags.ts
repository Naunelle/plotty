/* The tag library: editing tags, linking them to scenes and finding them in scene text. */
import type {
  CardTag,
  Card,
  Tag,
  TagRef,
  StoryState,
  ScanOptions,
  ScanResult,
  ProjectScan,
  TagForm,
} from "./types.ts";
import { TAG_COLOURS } from "./colours.ts";
import { draftToText, mapDraftText, withDraft } from "./drafts.ts";
import { uid } from "./id.ts";

export const TAG_REF_MODES: readonly string[] = ["ignore", "review", "assign"];

export const tagKey = (s: string | null | undefined): string =>
  String(s || "")
    .trim()
    .toLowerCase();

export function tagAdd(
  s: StoryState,
  {
    name,
    type = "",
    colour = "",
    aliases = [],
  }: { name: string; type?: string; colour?: string; aliases?: string[] },
): { state: StoryState; tag: Tag | null } {
  const nm = String(name || "").trim();
  const lib = s.tagLib || [];
  if (!nm) return { state: s, tag: null };
  const dup = lib.find((t) => tagKey(t.name) === tagKey(nm));
  if (dup) return { state: s, tag: dup };
  const tag: Tag = {
    id: uid(),
    name: nm,
    type: String(type || "").trim(),
    colour: colour || TAG_COLOURS[lib.length % TAG_COLOURS.length],
    aliases: Array.from(new Set((aliases || []).map((a) => String(a).trim()).filter(Boolean))),
    extra: [],
  };
  return { state: { ...s, tagLib: [...lib, tag] }, tag };
}

export function tagUpdate(s: StoryState, id: string, patch: Partial<Tag>): StoryState {
  return { ...s, tagLib: (s.tagLib || []).map((t) => (t.id === id ? { ...t, ...patch } : t)) };
}

export function tagRename(s: StoryState, id: string, name: string): StoryState {
  const nm = String(name || "").trim();
  if (!nm || (s.tagLib || []).some((t) => t.id !== id && tagKey(t.name) === tagKey(nm))) return s;
  return tagUpdate(s, id, { name: nm });
}

export function tagAliasAdd(s: StoryState, id: string, alias: string): StoryState {
  const a = String(alias || "").trim();
  const t = (s.tagLib || []).find((x) => x.id === id);
  if (!a || !t || tagKey(a) === tagKey(t.name) || t.aliases.some((x) => tagKey(x) === tagKey(a)))
    return s;
  return tagUpdate(s, id, { aliases: [...t.aliases, a] });
}

export function tagAliasRemove(s: StoryState, id: string, alias: string): StoryState {
  const t = (s.tagLib || []).find((x) => x.id === id);
  return t ? tagUpdate(s, id, { aliases: t.aliases.filter((x) => x !== alias) }) : s;
}

export function tagDelete(s: StoryState, id: string): StoryState {
  return {
    ...s,
    tagLib: (s.tagLib || []).filter((t) => t.id !== id),
    cards: s.cards.map((c) =>
      (c.tags || []).some((t) => t.type === "TagLink" && t.tagId === id)
        ? { ...c, tags: c.tags.filter((t) => !(t.type === "TagLink" && t.tagId === id)) }
        : c,
    ),
    tagRefs: (s.tagRefs || []).map((r) => {
      const cand = r.candidateTagIds.filter((x) => x !== id);
      return cand.length === r.candidateTagIds.length
        ? r
        : {
            ...r,
            candidateTagIds: cand,
            mode: cand.length ? r.mode : r.mode === "assign" ? "ignore" : r.mode,
          };
    }),
    tagRes: (s.tagRes || []).filter((x) => x.tagId !== id),
  };
}

export function tagLink(
  s: StoryState,
  cardId: string,
  tagId: string,
  extra: Partial<CardTag> = {},
): StoryState {
  if (!(s.tagLib || []).some((t) => t.id === tagId)) return s;
  return {
    ...s,
    cards: s.cards.map((c) =>
      c.id !== cardId || (c.tags || []).some((t) => t.type === "TagLink" && t.tagId === tagId)
        ? c
        : { ...c, tags: [...(c.tags || []), { id: uid(), type: "TagLink", tagId, ...extra }] },
    ),
  };
}

export function tagUnlink(s: StoryState, cardId: string, linkId: string): StoryState {
  return {
    ...s,
    cards: s.cards.map((c) =>
      c.id === cardId ? { ...c, tags: (c.tags || []).filter((t) => t.id !== linkId) } : c,
    ),
  };
}

export function tagMerge(s: StoryState, fromId: string, intoId: string): StoryState {
  const from = (s.tagLib || []).find((t) => t.id === fromId),
    into = (s.tagLib || []).find((t) => t.id === intoId);
  if (!from || !into || fromId === intoId) return s;
  let n = s;
  [from.name, ...from.aliases].forEach((a) => {
    n = tagAliasAdd(n, intoId, a);
  });
  n = {
    ...n,
    cards: n.cards.map((c) => {
      if (!(c.tags || []).some((t) => t.type === "TagLink" && t.tagId === fromId)) return c;
      const hasInto = c.tags.some((t) => t.type === "TagLink" && t.tagId === intoId);
      return {
        ...c,
        tags: hasInto
          ? c.tags.filter((t) => !(t.type === "TagLink" && t.tagId === fromId))
          : c.tags.map((t) =>
              t.type === "TagLink" && t.tagId === fromId ? { ...t, tagId: intoId } : t,
            ),
      };
    }),
    tagRefs: (n.tagRefs || []).map((r) => ({
      ...r,
      candidateTagIds: Array.from(
        new Set(r.candidateTagIds.map((x) => (x === fromId ? intoId : x))),
      ),
    })),
    tagRes: (n.tagRes || []).map((x) => (x.tagId === fromId ? { ...x, tagId: intoId } : x)),
  };
  return { ...n, tagLib: (n.tagLib || []).filter((t) => t.id !== fromId) };
}

export function tagRefSet(
  s: StoryState,
  ref: { text: string; mode?: string; candidateTagIds?: string[] },
): StoryState {
  const text = String(ref.text || "").trim();
  if (!text) return s;
  const rec: TagRef = {
    text,
    mode: ref.mode && TAG_REF_MODES.includes(ref.mode) ? ref.mode : "ignore",
    candidateTagIds: ref.candidateTagIds || [],
  };
  const refs = s.tagRefs || [];
  return {
    ...s,
    tagRefs: refs.some((r) => tagKey(r.text) === tagKey(text))
      ? refs.map((r) => (tagKey(r.text) === tagKey(text) ? rec : r))
      : [...refs, rec],
  };
}

export function tagResolve(s: StoryState, sceneId: string, ref: string, tagId: string): StoryState {
  const rest = (s.tagRes || []).filter(
    (x) => !(x.sceneId === sceneId && tagKey(x.ref) === tagKey(ref)),
  );
  return { ...s, tagRes: [...rest, { sceneId, ref, tagId: tagId || "" }] };
}

export function scanText(text: string, lib?: Tag[], refs?: TagRef[]): ScanResult {
  const forms = new Map<string, { form: string; tagIds: Set<string>; ref: TagRef | null }>();
  (lib || []).forEach((t) =>
    [t.name, ...(t.aliases || [])].forEach((f) => {
      const k = tagKey(f);
      if (!k) return;
      const e = forms.get(k) || { form: f, tagIds: new Set(), ref: null };
      e.tagIds.add(t.id);
      forms.set(k, e);
    }),
  );
  (refs || []).forEach((r) => {
    const k = tagKey(r.text);
    if (!k) return;
    const e = forms.get(k) || { form: r.text, tagIds: new Set(), ref: null };
    e.ref = r;
    forms.set(k, e);
  });
  const out: ScanResult = { matches: [], ambiguous: [] };
  if (!text || !forms.size) return out;
  const keys = [...forms.keys()].sort((a, b) => b.length - a.length);
  const re = new RegExp(
    "(?<![\\p{L}\\p{N}_])(?:" +
      keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") +
      ")(?![\\p{L}\\p{N}_])",
    "giu",
  );
  const hits = new Map<string, number>();
  for (const m of String(text).matchAll(re)) {
    const k = tagKey(m[0]);
    hits.set(k, (hits.get(k) || 0) + 1);
  }
  const order = new Map((lib || []).map((t, i) => [t.id, i]));
  hits.forEach((count, k) => {
    const e = forms.get(k)!;
    if (e.ref)
      out.ambiguous.push({
        kind: "ref",
        text: e.form,
        count,
        mode: e.ref.mode,
        candidateTagIds: e.ref.candidateTagIds,
      });
    else if (e.tagIds.size > 1)
      out.ambiguous.push({
        kind: "shared",
        text: e.form,
        count,
        mode: "ignore",
        candidateTagIds: [...e.tagIds],
      });
    else out.matches.push({ tagId: [...e.tagIds][0], form: e.form, count });
  });
  out.matches.sort((a, b) => order.get(a.tagId)! - order.get(b.tagId)! || b.count - a.count);
  return out;
}

export function sceneScanText(card: Card, opts?: ScanOptions): string {
  return [draftToText(card.draft || ""), opts && opts.summary ? draftToText(card.text || "") : ""]
    .filter(Boolean)
    .join("\n");
}

export function scanScene(card: Card, state: StoryState, opts?: ScanOptions): ScanResult {
  return scanText(sceneScanText(card, opts), state.tagLib, state.tagRefs);
}

export function scanProject(state: StoryState, opts?: ScanOptions): ProjectScan {
  const perScene: ProjectScan["perScene"] = {};
  const tags: ProjectScan["tags"] = {};
  (state.tagLib || []).forEach((t) => {
    tags[t.id] = { forms: {}, total: 0, scenes: [], untaggedScenes: [] };
  });
  state.cards.forEach((card) => {
    const r = scanScene(card, state, opts);
    perScene[card.id] = r;
    const linked = new Set(
      (card.tags || []).filter((t) => t.type === "TagLink").map((t) => t.tagId),
    );
    r.matches.forEach((m) => {
      const e = tags[m.tagId];
      if (!e) return;
      e.forms[m.form] = (e.forms[m.form] || 0) + m.count;
      e.total += m.count;
      e.scenes.push(card.id);
      if (!linked.has(m.tagId)) e.untaggedScenes.push(card.id);
    });
  });
  return { perScene, tags };
}

export function tagFormsMap(state: StoryState): Map<string, TagForm> {
  const forms = new Map<string, TagForm>();
  (state.tagLib || []).forEach((t) =>
    [t.name, ...(t.aliases || [])].forEach((f) => {
      const k = tagKey(f);
      if (!k) return;
      const e = forms.get(k) || { form: f, tagIds: new Set(), ref: false };
      e.tagIds.add(t.id);
      forms.set(k, e);
    }),
  );
  (state.tagRefs || []).forEach((r) => {
    const k = tagKey(r.text);
    if (!k) return;
    const e = forms.get(k) || { form: r.text, tagIds: new Set(), ref: true };
    e.ref = true;
    forms.set(k, e);
  });
  return forms;
}

export function tagSafeForms(state: StoryState, tagId: string): string[] {
  const t = (state.tagLib || []).find((x) => x.id === tagId);
  if (!t) return [];
  const fm = tagFormsMap(state);
  return [t.name, ...(t.aliases || [])].filter((f) => {
    const e = fm.get(tagKey(f));
    return e && !e.ref && e.tagIds.size === 1;
  });
}

export function tagReplaceIn(
  text: string,
  state: StoryState,
  chosen: Set<string>,
  fn: (match: string) => string,
): string {
  const fm = tagFormsMap(state);
  if (!text || !fm.size || !chosen.size) return text;
  const keys = [...fm.keys()].sort((a, b) => b.length - a.length);
  const re = new RegExp(
    "(?<![\\p{L}\\p{N}_])(?:" +
      keys.map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") +
      ")(?![\\p{L}\\p{N}_])",
    "giu",
  );
  return String(text).replace(re, (m) => (chosen.has(tagKey(m)) ? fn(m) : m));
}

export function tagReplaceApply(
  s: StoryState,
  tagId: string,
  formKeys: string[],
  repl: string,
  o: { drafts?: boolean; text?: boolean; onlyTagged?: boolean; rename?: boolean },
): StoryState {
  const chosen = new Set(formKeys);
  const rp = () => repl;
  const cards = s.cards.map((c0) => {
    if (o.onlyTagged && !(c0.tags || []).some((t) => t.type === "TagLink" && t.tagId === tagId))
      return c0;
    let c = c0;
    if (o.drafts && c.draft) {
      const nd = mapDraftText(c.draft, (seg) => tagReplaceIn(seg, s, chosen, rp));
      if (nd !== c.draft) c = withDraft(c, nd);
    }
    if (o.text && c.text) {
      const nt = mapDraftText(c.text, (seg) => tagReplaceIn(seg, s, chosen, rp));
      if (nt !== c.text) c = { ...c, text: nt };
    }
    if (
      c.tags &&
      c.tags.some(
        (t) =>
          t.type === "TagLink" && t.tagId === tagId && t.anchor && chosen.has(tagKey(t.anchor)),
      )
    )
      c = {
        ...c,
        tags: c.tags.map((t) =>
          t.type === "TagLink" && t.tagId === tagId && t.anchor && chosen.has(tagKey(t.anchor))
            ? { ...t, anchor: repl }
            : t,
        ),
      };
    return c;
  });
  let n: StoryState = { ...s, cards };
  if (o.rename) n = tagRename(n, tagId, repl);
  return n;
}

export const STOP_WORDS = new Set([
  "the",
  "a",
  "an",
  "and",
  "but",
  "so",
  "she",
  "he",
  "it",
  "they",
  "then",
  "when",
  "as",
  "if",
  "in",
  "on",
  "at",
  "of",
  "to",
  "i",
  "we",
  "you",
  "his",
  "her",
  "their",
  "this",
  "that",
  "there",
  "what",
  "why",
  "how",
  "who",
  "after",
  "before",
  "while",
  "with",
  "for",
  "not",
  "no",
  "yes",
  "oh",
  "now",
  "just",
  "one",
  "all",
  "my",
  "me",
  "our",
  "your",
  "its",
  "them",
  "him",
  "us",
  "or",
  "by",
  "from",
  "is",
  "was",
]);

export function findUnassigned(state: StoryState): { text: string; count: number }[] {
  const known = new Set<string>();
  (state.tagLib || []).forEach((t) =>
    [t.name, ...(t.aliases || [])].forEach((f) => known.add(tagKey(f))),
  );
  (state.tagRefs || []).forEach((r) => known.add(tagKey(r.text)));
  const found = new Map<string, { text: string; scenes: Set<string> }>();
  state.cards.forEach((card) => {
    const text = sceneScanText(card);
    for (const m of text.matchAll(/\p{Lu}[\p{L}'\u2019]*(?:[ \t]+\p{Lu}[\p{L}'\u2019]*)*/gu)) {
      const before = text.slice(0, m.index).replace(/[ \t"\u201c\u2018'([]+$/, "");
      const atStart = !before || /[.!?\n]$/.test(before);
      let words = m[0].split(/[ \t]+/).map((w) => w.replace(/['\u2019]s$/i, ""));
      if (atStart) {
        if (words.length < 2) continue;
        if (STOP_WORDS.has(words[0].toLowerCase())) words = words.slice(1);
      }
      if (!words.length) continue;
      const label = words.join(" ");
      const k = tagKey(label);
      if (k.length < 2 || known.has(k) || STOP_WORDS.has(k)) continue;
      const e = found.get(k) || { text: label, scenes: new Set() };
      e.scenes.add(card.id);
      found.set(k, e);
    }
  });
  return [...found.values()]
    .filter((e) => e.scenes.size >= 2)
    .map((e) => ({ text: e.text, count: e.scenes.size }))
    .sort((a, b) => b.count - a.count || a.text.localeCompare(b.text))
    .slice(0, 60);
}

export function refContext(
  card: Card,
  ref: string,
): { pre: string; hit: string; post: string } | null {
  const text = sceneScanText(card).replace(/\s+/g, " ");
  const re = new RegExp(
    "(?<![\\p{L}\\p{N}_])" + ref.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "(?![\\p{L}\\p{N}_])",
    "iu",
  );
  const m = re.exec(text);
  if (!m) return null;
  return {
    pre: (m.index > 70 ? "\u2026" : "") + text.slice(Math.max(0, m.index - 70), m.index),
    hit: m[0],
    post:
      text.slice(m.index + m[0].length, m.index + m[0].length + 70) +
      (text.length > m.index + m[0].length + 70 ? "\u2026" : ""),
  };
}

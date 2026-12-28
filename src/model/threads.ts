/* Plot threads: a thread is a name, linked to scenes by tags of type "Thread". */
import type { CardTag, StoryState } from "./types.ts";
import { GENERIC_PLACEHOLDER, chronoOrderMap } from "./cards.ts";
import { THREAD_COLORS, hashColorIndex } from "./colours.ts";
import { uid } from "./id.ts";

export function threadMapKey<V>(
  obj: Record<string, V> | undefined,
  from: string,
  to: string,
): Record<string, V> {
  const next: Record<string, V> = { ...(obj || {}) };
  if (from in next) {
    next[to] = next[from];
    delete next[from];
  }
  return next;
}

export function threadRename(s: StoryState, oldName: string, newName: string): StoryState {
  const nn = (newName || "").trim();
  if (!nn || nn === oldName || (s.threads || []).includes(nn)) return s;
  const colors = threadMapKey(s.threadColors, oldName, nn);
  if (!(nn in colors)) colors[nn] = THREAD_COLORS[hashColorIndex(oldName) % THREAD_COLORS.length];
  return {
    ...s,
    threads: (s.threads || []).map((t) => (t === oldName ? nn : t)),
    threadNotes: threadMapKey(s.threadNotes, oldName, nn),
    threadColors: colors,
    threadLanes: threadMapKey(s.threadLanes, oldName, nn),
    threadResolved: threadMapKey(s.threadResolved, oldName, nn),
    cards: s.cards.map((c) => ({
      ...c,
      tags: (c.tags || []).map((t) =>
        t.type === "Thread" && t.note === oldName ? { ...t, note: nn } : t,
      ),
      ...(c.critique && c.critique.some((n) => n.thread === oldName)
        ? { critique: c.critique.map((n) => (n.thread === oldName ? { ...n, thread: nn } : n)) }
        : {}),
    })),
  };
}

export function threadAddRole(
  s: StoryState,
  threadName: string,
  cardId: string,
  role: string,
): StoryState {
  return {
    ...s,
    cards: s.cards.map((c) =>
      c.id === cardId
        ? { ...c, tags: [...c.tags, { id: uid(), type: "Thread", role, note: threadName }] }
        : c,
    ),
  };
}

export function threadNewCard(
  s: StoryState,
  threadName: string,
  title: string,
  role: string,
  chapterId: string | null,
): StoryState {
  return {
    ...s,
    cards: [
      ...s.cards,
      {
        id: uid(),
        act: null,
        gapIndex: null,
        chapterId,
        title,
        text: "",
        notes: "",
        tags: [{ id: uid(), type: "Thread", role, note: threadName }],
        placeholder: GENERIC_PLACEHOLDER,
        customColor: null,
        major: false,
      },
    ],
  };
}

export function threadDelete(s: StoryState, name: string): StoryState {
  const drop = <V>(obj: Record<string, V> | undefined): Record<string, V> => {
    const next: Record<string, V> = { ...(obj || {}) };
    delete next[name];
    return next;
  };
  return {
    ...s,
    threads: (s.threads || []).filter((t) => t !== name),
    threadNotes: drop(s.threadNotes),
    threadColors: drop(s.threadColors),
    threadLanes: drop(s.threadLanes),
    threadResolved: drop(s.threadResolved),
    cards: s.cards.map((c) => ({
      ...c,
      tags: (c.tags || []).filter((t) => !(t.type === "Thread" && t.note === name)),
      ...(c.critique && c.critique.some((n) => n.thread === name)
        ? { critique: c.critique.map((n) => (n.thread === name ? { ...n, thread: "" } : n)) }
        : {}),
    })),
  };
}

const noteOf = (t: CardTag): string => t.note ?? "";

export function settleThreadRoles(s: StoryState): StoryState {
  const names = new Set<string>();
  s.cards.forEach((c) =>
    (c.tags || []).forEach((t) => {
      if (t.type === "Thread" && t.role === "auto") names.add(noteOf(t));
    }),
  );
  if (!names.size) return s;
  const order = chronoOrderMap(s.cards, s.chapters);
  const roleOf: Record<string, Record<string, string>> = {};
  names.forEach((name) => {
    const linked = s.cards
      .filter((c) => (c.tags || []).some((t) => t.type === "Thread" && noteOf(t) === name))
      .sort((a, b) => (order[a.id] ?? 1e9) - (order[b.id] ?? 1e9));
    roleOf[name] = {};
    linked.forEach((c, i) => {
      roleOf[name][c.id] = i === 0 ? "setup" : i === linked.length - 1 ? "payoff" : "step";
    });
  });
  return {
    ...s,
    cards: s.cards.map((c) =>
      (c.tags || []).some((t) => t.type === "Thread" && roleOf[noteOf(t)])
        ? {
            ...c,
            tags: c.tags.map((t) =>
              t.type === "Thread" && roleOf[noteOf(t)] && roleOf[noteOf(t)][c.id]
                ? { ...t, role: roleOf[noteOf(t)][c.id] }
                : t,
            ),
          }
        : c,
    ),
  };
}

export function threadLinkScene(s: StoryState, cardId: string, name: string): StoryState {
  const card = s.cards.find((c) => c.id === cardId);
  if (!card || !name) return s;
  let cardsNext = s.cards;
  if (!(card.tags || []).some((t) => t.type === "Thread" && t.note === name)) {
    cardsNext = s.cards.map((c) =>
      c.id === cardId
        ? {
            ...c,
            tags: [
              ...(c.tags || []),
              { id: uid(), type: "Thread", role: "step", note: name, viaNote: true },
            ],
          }
        : c,
    );
  }
  const order = chronoOrderMap(cardsNext, s.chapters);
  const linked = cardsNext
    .filter((c) => (c.tags || []).some((t) => t.type === "Thread" && t.note === name))
    .sort((a, b) => (order[a.id] ?? 1e9) - (order[b.id] ?? 1e9));
  const roleOf: Record<string, string> = {};
  linked.forEach((c, i) => {
    roleOf[c.id] = i === 0 ? "setup" : i === linked.length - 1 ? "payoff" : "step";
  });
  return {
    ...s,
    cards: cardsNext.map((c) =>
      roleOf[c.id]
        ? {
            ...c,
            tags: c.tags.map((t) =>
              t.type === "Thread" && t.note === name ? { ...t, role: roleOf[c.id] } : t,
            ),
          }
        : c,
    ),
  };
}

export function threadUnlinkScene(s: StoryState, cardId: string, name: string): StoryState {
  if (!name) return s;
  const card = s.cards.find((c) => c.id === cardId);
  if (!card || (card.critique || []).some((n) => n.thread === name)) return s;
  if (!(card.tags || []).some((t) => t.type === "Thread" && t.note === name && t.viaNote)) return s;
  return {
    ...s,
    cards: s.cards.map((c) => {
      if (c.id === cardId)
        return {
          ...c,
          tags: (c.tags || []).filter(
            (t) => !(t.type === "Thread" && t.note === name && t.viaNote),
          ),
        };
      return (c.tags || []).some((t) => t.type === "Thread" && t.note === name)
        ? {
            ...c,
            tags: c.tags.map((t) =>
              t.type === "Thread" && t.note === name ? { ...t, role: "auto" } : t,
            ),
          }
        : c;
    }),
  };
}

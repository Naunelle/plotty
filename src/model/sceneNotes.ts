/* The kinds of notes that a scene has: on passages, on its threads and on its tags. */
import type { Card, CardTag, Critique } from "./types.ts";

export type NoteKind = "text" | "thread" | "tag";

export const kindOf = ({ thread }: Critique): NoteKind => (thread ? "thread" : "text");

interface NoteFilter {
  id: string;
  label: string;
  title: string;
  /** What it says when a scene has none. */
  none: string;
  kinds: NoteKind[];
}

export const NOTE_FILTERS: NoteFilter[] = [
  {
    id: "all",
    label: "All",
    title: "Show every note",
    none: "Highlight a passage in the text and press Add note. Your notes appear here, numbered to match.",
    kinds: ["text", "thread", "tag"],
  },
  {
    id: "text",
    label: "Text",
    title: "Show only notes that are not linked to a thread",
    none: "No text notes on this scene.",
    kinds: ["text"],
  },
  {
    id: "thread",
    label: "Thread",
    title: "Show only notes linked to a thread",
    none: "No thread notes on this scene.",
    kinds: ["thread"],
  },
  {
    id: "tag",
    label: "Tag",
    title: "Show only tag notes",
    none: "No tag notes on this scene.",
    kinds: ["tag"],
  },
];

export const noteFilter = (id: string): NoteFilter =>
  NOTE_FILTERS.find((f) => f.id === id) ?? NOTE_FILTERS[0];

/** The threads a scene is linked to without a passage that shows why, each once. */
export function unmarkedThreads({ tags, critique = [] }: Card): CardTag[] {
  const seen = new Set(["", ...critique.map((n) => n.thread)]);
  return tags.filter((t) => {
    const name = t.note ?? "";
    if (t.type !== "Thread" || seen.has(name)) return false;
    seen.add(name);
    return true;
  });
}

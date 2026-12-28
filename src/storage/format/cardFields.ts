/* The fields of a scene, in the order they are written. */
import { GENERIC_PLACEHOLDER } from "../../model/cards.ts";
import { uid } from "../../model/id.ts";
import { stickersFromMd, stickersOf, stickersToMd } from "../../model/stickers.ts";
import type { Card, Critique } from "../../model/types.ts";
import { parseWords } from "../../model/words.ts";
import { isRecord, parseJson, textOf } from "../json.ts";
import { esc, type Escaping } from "./escaping.ts";
import { readTag, writeTag } from "./tagKinds.ts";

type ReadItem = (card: Card, value: string, escaping: Escaping) => void;

interface CardField {
  label: string;
  /** What follows the colon. Null leaves the field out of the file. */
  write(card: Card): string | null;
  /** Whether a line with this after the colon is the field at all. */
  matches(value: string): boolean;
  /** Reads the field's own line. A list returns how to read the lines under it. */
  read(card: Card, value: string, escaping: Escaping): ReadItem | null;
}

/** A field with its value on the same line. */
function value(label: string, write: CardField["write"], read: ReadItem): CardField {
  return {
    label,
    write(card) {
      const text = write(card);
      return text === null ? null : ` ${text}`;
    },
    matches: () => true,
    read(card, text, escaping) {
      read(card, text, escaping);
      return null;
    },
  };
}

/** A field with one indented line for each item. */
function list(
  label: string,
  write: (card: Card) => string[] | null,
  start: (card: Card) => void,
  readItem: ReadItem,
): CardField {
  return {
    label,
    write: (card) =>
      write(card)
        ?.map((item) => `\n  - ${item}`)
        .join("") ?? null,
    matches: (text) => !text.trim(),
    read(card) {
      start(card);
      return readItem;
    },
  };
}

const integer = (text: string): number | null => (text.trim() ? parseInt(text, 10) : null);
const nothing = () => {};

function readNote(text: string): Critique | null {
  try {
    const n = parseJson(text);
    return isRecord(n) && n.id
      ? { id: textOf(n.id), text: textOf(n.text), thread: textOf(n.thread), quote: textOf(n.quote) }
      : null;
  } catch {
    return null;
  }
}

const FIELDS: CardField[] = [
  value(
    "id",
    (c) => c.id,
    (c, v) => {
      c.id = v.trim() || c.id;
    },
  ),
  value(
    "chapterId",
    (c) => c.chapterId || "",
    (c, v) => {
      c.chapterId = v.trim() || null;
    },
  ),
  value(
    "act",
    (c) => String(c.act ?? ""),
    (c, v) => {
      c.act = integer(v);
    },
  ),
  value(
    "gapIndex",
    (c) => String(c.gapIndex ?? ""),
    (c, v) => {
      c.gapIndex = integer(v);
    },
  ),
  value(
    "major",
    (c) => String(!!c.major),
    (c, v) => {
      c.major = v.trim() === "true";
    },
  ),
  value(
    "color",
    (c) => c.customColor || "",
    (c, v) => {
      c.customColor = v.trim() || null;
    },
  ),
  value(
    "words",
    (c) => String(c.words ?? ""),
    (c, v) => {
      c.words = parseWords(v);
    },
  ),
  value(
    "wordTarget",
    (c) => String(c.wordTarget ?? ""),
    (c, v) => {
      c.wordTarget = parseWords(v);
    },
  ),
  value(
    "stickers",
    (c) => stickersToMd(stickersOf(c)) || null,
    (c, v) => {
      c.stickers = stickersFromMd(v);
    },
  ),
  value(
    "trackAngle",
    (c) => String(c.trackAngle ?? ""),
    (c, v) => {
      const angle = parseFloat(v);
      c.trackAngle = Number.isFinite(angle) ? angle : null;
    },
  ),
  value(
    "placeholder",
    (c) => esc(c.placeholder),
    (c, v, escaping) => {
      c.placeholder = escaping.text(v) || GENERIC_PLACEHOLDER;
    },
  ),
  value(
    "text",
    (c) => esc(c.text),
    (c, v, escaping) => {
      c.text = escaping.text(v);
    },
  ),
  value(
    "notes",
    (c) => esc(c.notes),
    (c, v, escaping) => {
      c.notes = escaping.text(v);
    },
  ),
  value(
    "draft",
    (c) => (c.draft ? esc(c.draft) : null),
    (c, v, escaping) => {
      c.draft = escaping.text(v);
    },
  ),
  list(
    "critique",
    (c) => (c.critique?.length ? c.critique.map((n) => JSON.stringify(n)) : null),
    (c) => {
      c.critique = [];
    },
    (c, v) => {
      const note = readNote(v);
      if (note) (c.critique ||= []).push(note);
    },
  ),
  list(
    "tags",
    (c) => (c.tags || []).map(writeTag),
    nothing,
    (c, v, escaping) => c.tags.push(readTag(v, escaping)),
  ),
  // Written by early versions of the prototype. Read past them.
  value("legacyAct", () => null, nothing),
  list("values", () => null, nothing, nothing),
];

const byLabel = new Map(FIELDS.map((f) => [f.label, f]));

export function writeCard(card: Card): string {
  const fields = FIELDS.map((f) => {
    const text = f.write(card);
    return text === null ? "" : `- ${f.label}:${text}\n`;
  });
  return `### ${esc(card.title)}\n${fields.join("")}\n---\n\n`;
}

const blankCard = (title: string): Card => ({
  id: uid(),
  act: null,
  gapIndex: null,
  chapterId: null,
  title,
  text: "",
  notes: "",
  tags: [],
  placeholder: GENERIC_PLACEHOLDER,
  customColor: null,
  major: false,
});

/** Reads every scene from the lines of the scenes section. */
export function readCards(lines: string[], escaping: Escaping): Card[] {
  const cards: Card[] = [];
  let current: Card | null = null;
  let readItem: ReadItem | null = null;
  for (const line of lines) {
    const heading = line.match(/^###\s+(.*)$/);
    if (heading) {
      current = blankCard(escaping.text(heading[1].trim()));
      cards.push(current);
      readItem = null;
      continue;
    }
    if (!current) continue;
    const field = line.match(/^- (\w+):\s*(.*)$/);
    const known = byLabel.get(field?.[1] ?? "");
    if (field && known?.matches(field[2])) {
      readItem = known.read(current, field[2], escaping);
      continue;
    }
    const item = line.match(/^\s{2}-\s*(.*)$/);
    if (item) readItem?.(current, item[1], escaping);
    else if (line.trim() === "---") current = null;
  }
  return cards;
}

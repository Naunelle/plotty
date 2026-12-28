/* The kinds of tag on a scene. Each is one line: its kind, then its fields. */
import { uid } from "../../model/id.ts";
import type { CardTag } from "../../model/types.ts";
import { decode, encode, escField, splitFields, type Escaping } from "./escaping.ts";

interface TagKind {
  write(tag: CardTag): string[];
  read(fields: string[], escaping: Escaping): Omit<CardTag, "id">;
}

const tagLink: TagKind = {
  write: (t) => ["TagLink", t.tagId ?? "", encode(t.anchor), encode(t.comment), ...(t.extra || [])],
  read: (f) => ({
    type: "TagLink",
    tagId: f[1] || "",
    ...(f[2] ? { anchor: decode(f[2]) } : {}),
    ...(f[3] ? { comment: decode(f[3]) } : {}),
    ...(f.length > 4 ? { extra: f.slice(4) } : {}),
  }),
};

/** Intensity goes from 1 to 5 in half steps. */
function readIntensity(field: string | undefined): { intensity?: number } {
  const intensity = Math.round(parseFloat(field ?? "") * 2) / 2;
  return intensity >= 1 && intensity <= 5 ? { intensity } : {};
}

function readComment(field: string | undefined): { comment?: string } {
  if (!field) return {};
  try {
    return { comment: decodeURIComponent(field) };
  } catch {
    return {};
  }
}

const thread: TagKind = {
  write: (t) => [
    "Thread",
    String(t.role),
    escField(t.note),
    String(t.intensity || ""),
    ...(t.comment || t.viaNote ? [encode(t.comment)] : []),
    ...(t.viaNote ? ["viaNote"] : []),
  ],
  read: (f, escaping) => ({
    type: "Thread",
    role: f[1],
    note: escaping.text(f[2]),
    ...readIntensity(f[3]),
    ...readComment(f[4]),
    ...(f[5] === "viaNote" ? { viaNote: true } : {}),
  }),
};

/** Any other kind is a label the writer made up. */
const label: TagKind = {
  write: (t) => [escField(t.type), escField(t.char), t.direction || "up", escField(t.note)],
  read: (f, escaping) => ({
    type: escaping.plain(f[0]),
    char: escaping.text(f[1]),
    direction: f[2] || "up",
    note: escaping.text(f[3]),
  }),
};

const KINDS = new Map<string, TagKind>([
  ["TagLink", tagLink],
  ["Thread", thread],
]);
const kindOf = (type: string): TagKind => KINDS.get(type) ?? label;

export function writeTag(tag: CardTag): string {
  return kindOf(tag.type).write(tag).join(" | ");
}

export function readTag(line: string, escaping: Escaping): CardTag {
  const fields = splitFields(line);
  return { id: uid(), ...kindOf(fields[0]).read(fields, escaping) };
}

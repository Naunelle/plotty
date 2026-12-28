/* Grouping chapters into the parts of a book. */
import type { Chapter, Part, Band, BandDrag, BandTarget } from "./types.ts";
import { uid } from "./id.ts";

export const CIRCLE_STAGES = ["You", "Need", "Go", "Search", "Find", "Take", "Return", "Change"];

export const DICHOTOMY_DEFAULT = [
  "Order",
  "Chaos",
  "Ignorance",
  "Enlightenment",
  "Familiar",
  "Unfamiliar",
  "Death",
  "Life",
];

export function structureBands(chapters: Chapter[], parts?: Part[]): Band[] {
  const partOf: Record<string, Part> = {};
  (parts || []).forEach((p) =>
    p.chapterIds.forEach((id) => {
      partOf[id] = p;
    }),
  );
  const bands: Band[] = [];
  const seen = new Set();
  chapters.forEach((ch) => {
    const p = partOf[ch.id];
    if (p) {
      if (seen.has(p.id)) return;
      seen.add(p.id);
      bands.push({
        key: p.id,
        partId: p.id,
        name: p.name,
        chs: chapters.filter((c) => partOf[c.id] === p).map((c) => c.id),
      });
    } else {
      const last = bands[bands.length - 1];
      if (last && !last.partId) last.chs.push(ch.id);
      else bands.push({ key: "np-" + ch.id, partId: null, name: null, chs: [ch.id] });
    }
  });
  return bands;
}

export function mergeNoPart(bands: Band[]): Band[] {
  const out: Band[] = [];
  bands.forEach((b) => {
    const l = out[out.length - 1];
    if (l && !l.partId && !b.partId) l.chs = [...l.chs, ...b.chs];
    else out.push({ ...b, chs: [...b.chs] });
  });
  return out;
}

export function structureDrop(
  bands: Band[],
  drag: BandDrag,
  target: BandTarget,
  newName?: string,
): Band[] {
  let out: Band[] = bands.map((b) => ({ ...b, chs: [...b.chs] }));
  if (drag.t === "ch") {
    const id = drag.id as string;
    if (target.t === "card" && target.id === id) return bands;
    out.forEach((b) => {
      b.chs = b.chs.filter((x) => x !== id);
    });
    if (target.t === "card") {
      const b = out.find((x) => x.chs.includes(target.id as string));
      if (!b) return bands;
      b.chs.splice(b.chs.indexOf(target.id as string), 0, id);
    } else if (target.t === "band") {
      const b = out.find((x) => x.key === target.key);
      if (!b) return bands;
      b.chs.push(id);
    } else if (target.t === "new") {
      const pid = uid();
      out.push({ key: pid, partId: pid, name: newName ?? null, chs: [id] });
    } else out.push({ key: "np-" + id, partId: null, name: null, chs: [id] });
    out = out.filter((b) => b.chs.length);
  } else if (drag.t === "part") {
    const m = out.find((b) => b.key === drag.key);
    if (!m || target.t !== "band" || target.key === drag.key) return bands;
    out = out.filter((b) => b !== m);
    out.splice(
      out.findIndex((b) => b.key === target.key),
      0,
      m,
    );
  } else if (drag.t === "unpart") {
    out = out.map((b) =>
      b.key === drag.key ? { key: "np-" + b.chs[0], partId: null, name: null, chs: b.chs } : b,
    );
  }
  return mergeNoPart(out);
}

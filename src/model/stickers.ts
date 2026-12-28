import type { Sticker, StickerType, Card } from "./types.ts";

export const STICKER_TYPES: StickerType[] = [
  { k: "q", n: "Question", g: "?", c: "#185FA5", bg: "#dbeaf7" },
  { k: "f", n: "Fix", g: "!", c: "#a32d2d", bg: "#fbe3e3" },
  { k: "k", n: "Keep", g: "\u2713", c: "#3b6d11", bg: "#e3f0d3" },
  { k: "s", n: "Star", g: "\u2605", c: "#854f0b", bg: "#fbebc9" },
  { k: "r", n: "Rewrite", g: "\u21BB", c: "#72243e", bg: "#f9dce6" },
  { k: "t", n: "Text", g: "Aa", c: "#444441", bg: "#eceae3" },
];

export const STICKER_BY: Record<string, StickerType> = {};
STICKER_TYPES.forEach((t) => {
  STICKER_BY[t.k] = t;
});

export const stickersOf = (c: Card | null | undefined): Sticker[] =>
  c && Array.isArray(c.stickers) ? c.stickers : [];

export const stickerApply = (list: Sticker[], k: string, label?: string): Sticker[] =>
  list.some((s) => s.k === k)
    ? list.filter((s) => s.k !== k)
    : [...list, k === "t" && (label || "").trim() ? { k, l: (label || "").trim() } : { k }];

export const stickersToMd = (list: Sticker[]): string =>
  list.map((s) => s.k + (s.l ? ":" + encodeURIComponent(s.l) : "")).join(",");

export const stickersFromMd = (str: string): Sticker[] =>
  str
    .split(",")
    .map((p): Sticker | null => {
      const i = p.indexOf(":");
      const k = (i < 0 ? p : p.slice(0, i)).trim();
      let l = "";
      if (i >= 0) {
        try {
          l = decodeURIComponent(p.slice(i + 1));
        } catch {
          l = p.slice(i + 1);
        }
      }
      return STICKER_BY[k] ? (l ? { k, l } : { k }) : null;
    })
    .filter((x): x is Sticker => Boolean(x));

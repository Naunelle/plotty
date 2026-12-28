/* Idea cards and their sketches. A sketch is saved as a compact string. */
import type { IdeaType, InkStroke } from "./types.ts";

export const IDEA_TYPES: IdeaType[] = [
  { name: "Place", c: "#cfe6c8", i: "#2d4f27" },
  { name: "Person", c: "#f6c9c9", i: "#6d2323" },
  { name: "Event", c: "#fbeaa8", i: "#5c4a00" },
  { name: "Object", c: "#cfdcf3", i: "#23406e" },
  { name: "Theme", c: "#e4d3f0", i: "#47276b" },
];

export function ideaType(name: string): IdeaType {
  return IDEA_TYPES.find((t) => t.name === name) || IDEA_TYPES[2];
}

export function encodeInk(strokes: InkStroke[]): string {
  return strokes
    .filter((s) => s.p.length)
    .map((s) => {
      const out = [s.p[0][0].toString(36), s.p[0][1].toString(36)];
      for (let i = 1; i < s.p.length; i++) {
        out.push((s.p[i][0] - s.p[i - 1][0]).toString(36));
        out.push((s.p[i][1] - s.p[i - 1][1]).toString(36));
      }
      return s.k + s.c + ":" + Math.round(s.w * 10).toString(36) + ":" + out.join(".");
    })
    .join("/");
}

export function decodeInk(str: string | null | undefined): InkStroke[] {
  if (!str) return [];
  const res: InkStroke[] = [];
  str.split("/").forEach((t) => {
    const parts = t.split(":");
    if (parts.length < 3 || !"pme".includes(parts[0][0])) return;
    const nums = parts[2].split(".").map((n) => parseInt(n, 36));
    if (nums.length < 2 || nums.some(isNaN)) return;
    let x = nums[0],
      y = nums[1];
    const p: [number, number][] = [[x, y]];
    for (let i = 2; i + 1 < nums.length; i += 2) {
      x += nums[i];
      y += nums[i + 1];
      p.push([x, y]);
    }
    res.push({
      k: parts[0][0],
      c: parseInt(parts[0].slice(1), 10) || 0,
      w: (parseInt(parts[1], 36) || 30) / 10,
      p,
    });
  });
  return res;
}

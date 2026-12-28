/* Colour palettes and colour arithmetic. No theme state lives here. */

export const PLACED_COLOR = "#eaf4f2";

export const PLACED_BORDER = "#a8d3cb";

export const QUARTER_COLORS = ["#e6f0dc", "#f6e0ee", "#eadfce", "#dbeef2"];

export const QUARTER_BORDERS = ["#a9cf8e", "#d99bc4", "#c4a77d", "#8fc3cf"];

export const UNASSIGNED_COLOR = "#f0eeec";

export const UNASSIGNED_BORDER = "#c9c4bd";

export const BOLD_PALETTE = [
  { name: "Blue", hex: "#86a6e4" },
  { name: "Yellow", hex: "#e4cb74" },
  { name: "Orange", hex: "#e4ab71" },
  { name: "Red", hex: "#de8484" },
  { name: "Purple", hex: "#b692e4" },
];

export const SOFT_PALETTE = [
  { name: "Sage", hex: "#9fd1a3" },
  { name: "Aqua", hex: "#82d1c9" },
  { name: "Rose", hex: "#eea6c3" },
  { name: "Lime", hex: "#cbdc8f" },
  { name: "Stone", hex: "#cdc5b8" },
];

export const PALE_PALETTE = [
  { name: "Pale blue", hex: "#dbe7fa" },
  { name: "Pale sky", hex: "#d6eef7" },
  { name: "Pale aqua", hex: "#d3f0ea" },
  { name: "Pale mint", hex: "#dcf1dc" },
  { name: "Pale lime", hex: "#eaf3cf" },
  { name: "Pale yellow", hex: "#fbf2c4" },
  { name: "Pale peach", hex: "#fbe4cf" },
  { name: "Pale coral", hex: "#f9d9d4" },
  { name: "Pale rose", hex: "#f8dbe8" },
  { name: "Pale lilac", hex: "#e8dcf6" },
  { name: "Pale lavender", hex: "#e2e3f7" },
  { name: "Pale stone", hex: "#e6e4df" },
];

export const THREAD_COLOR_PALETTE = [
  { name: "Violet", hex: "#7F77DD" },
  { name: "Coral", hex: "#D85A30" },
  { name: "Teal", hex: "#1D9E75" },
  { name: "Pink", hex: "#D4537E" },
  { name: "Amber", hex: "#BA7517" },
  { name: "Blue", hex: "#378ADD" },
  { name: "Green", hex: "#639922" },
  { name: "Gray", hex: "#888780" },
];

export const THREAD_COLORS = THREAD_COLOR_PALETTE.map((p) => p.hex);

export const TAG_COLOURS = ["#d6e4f7", "#d8eed8", "#f1dff0", "#f6e8cc", "#e6e4df", "#f3d9c8"];

export const DEFAULT_TEXT_COLOURS = ["#333333", "#3b3200"];

export function hashColorIndex(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return h;
}

export function darkenHex(hex: string, amt: number): string {
  const h = hex.replace("#", "");
  const num = parseInt(h, 16);
  let r = (num >> 16) & 255,
    g = (num >> 8) & 255,
    b = num & 255;
  r = Math.max(0, Math.round(r * (1 - amt)));
  g = Math.max(0, Math.round(g * (1 - amt)));
  b = Math.max(0, Math.round(b * (1 - amt)));
  return "#" + [r, g, b].map((x) => x.toString(16).padStart(2, "0")).join("");
}

/** Hue in degrees, the rest from 0 to 1. */
export function hslToHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)))));
  };
  return "#" + [0, 8, 4].map((n) => channel(n).toString(16).padStart(2, "0")).join("");
}

export function normColour(value: string | null | undefined): string | null {
  const v = (value || "").trim().toLowerCase();
  let m = v.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/);
  if (m) {
    const h = m[1];
    return (
      "#" +
      (h.length === 3
        ? h
            .split("")
            .map((c) => c + c)
            .join("")
        : h)
    );
  }
  m = v.match(/^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/);
  if (m)
    return (
      "#" +
      [m[1], m[2], m[3]]
        .map((x) => Math.min(255, parseInt(x, 10)).toString(16).padStart(2, "0"))
        .join("")
    );
  return null;
}

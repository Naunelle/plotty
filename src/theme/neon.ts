/*
 * Colours chosen by the writer (cards, chapters, threads) have no CSS variable, so
 * their neon version is worked out here. Hue is kept: pale colours turn dark, dark
 * ones turn light, and greys turn cyan.
 */
type Rgb = [number, number, number];
type Hsl = [number, number, number];

function toHsl([r255, g255, b255]: Rgb): Hsl {
  const [r, g, b] = [r255 / 255, g255 / 255, b255 / 255];
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, s, l];
}

function toHex(h: number, s: number, l: number): string {
  const a = s * Math.min(l, 1 - l);
  const channel = (n: number) => {
    const k = (n + h / 30) % 12;
    return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, Math.min(9 - k, 1)))));
  };
  return "#" + [0, 8, 4].map((n) => channel(n).toString(16).padStart(2, "0")).join("");
}

/** The neon version of a "#rrggbb" colour. */
export function neonColour(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const [h, s, l] = toHsl([(n >> 16) & 255, (n >> 8) & 255, n & 255]);
  if (s < 0.12) {
    if (l > 0.35 && l <= 0.78) return toHex(190, 0.5, 0.64 - (l - 0.35) * 0.4);
    if (l >= 0.5) return toHex(225, 0.45, 0.04 + (1 - l) * 0.5 + (l < 0.9 ? 0.05 : 0));
    return toHex(185, 0.9, 0.97 - l * 0.55);
  }
  const vivid = Math.min(1, s * 1.15 + 0.1);
  if (l >= 0.65) return toHex(h, vivid, 0.05 + (1 - l) * 0.5);
  if (l <= 0.35) return toHex(h, vivid, 0.97 - l * 0.55);
  return toHex(h, vivid, Math.max(0.52, Math.min(0.62, l)));
}

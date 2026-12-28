/*
 * Colours chosen by the writer (cards, chapters, threads) have no CSS variable, so
 * their neon version is worked out here. Hue is kept: pale colours turn dark, dark
 * ones turn light, and greys turn cyan.
 */
import { hslToHex } from "../model/colours.ts";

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

/** The neon version of a "#rrggbb" colour. */
export function neonColour(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  const [h, s, l] = toHsl([(n >> 16) & 255, (n >> 8) & 255, n & 255]);
  if (s < 0.12) {
    if (l > 0.35 && l <= 0.78) return hslToHex(190, 0.5, 0.64 - (l - 0.35) * 0.4);
    if (l >= 0.5) return hslToHex(225, 0.45, 0.04 + (1 - l) * 0.5 + (l < 0.9 ? 0.05 : 0));
    return hslToHex(185, 0.9, 0.97 - l * 0.55);
  }
  const vivid = Math.min(1, s * 1.15 + 0.1);
  if (l >= 0.65) return hslToHex(h, vivid, 0.05 + (1 - l) * 0.5);
  if (l <= 0.35) return hslToHex(h, vivid, 0.97 - l * 0.55);
  return hslToHex(h, vivid, Math.max(0.52, Math.min(0.62, l)));
}

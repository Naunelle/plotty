/* The colours that the writer can choose from in the Colours window. */
import { hslToHex } from "./colours.ts";

const HUES = [0, 22, 42, 65, 120, 165, 195, 215, 255, 285, 325];

/** Hue in degrees, the rest in percent. */
export const hslHex = (h: number, s: number, l: number): string =>
  hslToHex(h, s / 100, l / 100).toUpperCase();

/** One row for each lightness: every hue, then a grey. */
const rows = (saturation: number, lightness: number[], greys: number[]): string[][] =>
  lightness.map((l, row) => [
    ...HUES.map((h) => hslHex(h, saturation, l)),
    hslHex(0, 0, greys[row]),
  ]);

export const PASTEL_PALETTE = rows(72, [93, 89, 85, 81, 77], [97, 93, 89, 85, 81]);
export const HILITE_PALETTE = rows(92, [90, 83, 76], [94, 86, 78]);
export const WIDE_PALETTE = rows(68, [28, 38, 48, 58, 68], [10, 28, 45, 62, 78]);

export const TEXT_COLOURS: [name: string, hex: string][] = [
  ["Default", "#333333"],
  ["Red", "#B3261E"],
  ["Orange", "#C2570C"],
  ["Green", "#2E7D32"],
  ["Teal", "#00796B"],
  ["Blue", "#1565C0"],
  ["Purple", "#6A1B9A"],
  ["Grey", "#8A8A8A"],
];

/** The text colours that a toolbar can keep on show. */
export const STRIP_NAMES = ["Default", "Red", "Green", "Blue", "Purple", "Grey"];

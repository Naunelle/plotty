import { createContext, useContext } from "react";
import type { CSSProperties } from "react";
import { darkenHex } from "../model/colours.ts";
import { neonColour } from "./neon.ts";

/** A look is a set of CSS values in theme.css, plus what CSS can't work out by itself. */
export interface Look {
  id: string;
  label: string;
  /** How to show a "#rrggbb" colour that the writer chose. */
  shown: (colour: string) => string;
  /** How a chapter tab shows the colour that the writer gave it. */
  chapterTab: (colour: string) => CSSProperties;
  /** The four inks of a sketch, which keeps only their numbers. */
  inks: string[];
}

const paper: Look = {
  id: "paper",
  label: "Paper",
  shown: (colour) => colour,
  chapterTab: (colour) => ({ "--own": colour, "--own-dark": darkenHex(colour, 0.2) }),
  inks: ["#222222", "#aa3333", "#23406e", "#2d4f27"],
};

/** Neon tabs are all alike: the open one glows. */
const neon: Look = {
  id: "neon",
  label: "Neon",
  shown: neonColour,
  chapterTab: () => ({}),
  inks: ["#cfffff", "#ff2bd6", "#00e5ff", "#39ff14"],
};

export const LOOKS = [paper, neon];

export const lookFor = (id: string): Look => LOOKS.find((look) => look.id === id) ?? paper;

export const LookContext = createContext(paper);
export const useLook = (): Look => useContext(LookContext);

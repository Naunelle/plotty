import { useState } from "react";

const PEN = { k: "p", label: "Pen", w: 3 };
const ERASER = { k: "e", label: "Eraser", w: 22 };
export const INK_TOOLS = [PEN, { k: "m", label: "Marker", w: 14 }, ERASER];

/** What sketches are drawn with. It stays the same from idea to idea. */
export function useInkBox() {
  const [tool, setTool] = useState(PEN);
  const [colour, setColour] = useState(0);
  const [fingerDraws, setFingerDraws] = useState(false);
  return {
    tool,
    setTool,
    colour,
    /** An eraser has no colour, so choosing one means drawing. */
    setColour: (next: number) => {
      setColour(next);
      if (tool === ERASER) setTool(PEN);
    },
    fingerDraws,
    setFingerDraws,
  };
}

export type InkBox = ReturnType<typeof useInkBox>;

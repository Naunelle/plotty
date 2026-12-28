import type { MouseEvent } from "react";

/** What a click is meant for. The rest is empty space. */
const TAKES_CLICKS =
  "[data-scene], button, input, textarea, select, label, a, summary, dialog, [data-rich-text]";

/** A click that isn't on a scene or a control. Escape does the same from the keyboard. */
export const clearsOnEmptySpace = (clear: () => void) => ({
  onClick: (e: MouseEvent) => {
    if (e.target instanceof Element && !e.target.closest(TAKES_CLICKS)) clear();
  },
});

import type { MouseEvent } from "react";

/** A click on the element itself, and not on anything in it. Escape does the same from the keyboard. */
export const clearsOnEmptySpace = (clear: () => void) => ({
  onClick: (e: MouseEvent) => {
    if (e.target === e.currentTarget) clear();
  },
});

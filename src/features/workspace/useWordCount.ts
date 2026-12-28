import { useState } from "react";
import type { Card } from "../../model/types.ts";

/** Which scenes count towards the words of the book, in the word meter and in Count. */
export function useWordCount() {
  const [withUnplaced, setWithUnplaced] = useState(false);
  return {
    withUnplaced,
    setWithUnplaced,
    counts: (card: Card): boolean => withUnplaced || !!card.act,
  };
}

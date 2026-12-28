import { useState } from "react";

/** The tag that the library shows. It is still there after going to one of its scenes. */
export function useChosenTag() {
  const [id, choose] = useState<string | null>(null);
  return { id, choose };
}

import { useState } from "react";
import { useWorkspace } from "./workspace.ts";

/** A filter that belongs to one view. "Clear filters" puts it back to how it started. */
export function useClearable<T>(start: T) {
  const { timesCleared } = useWorkspace().filters;
  const [kept, setKept] = useState({ value: start, timesCleared });
  const value = kept.timesCleared === timesCleared ? kept.value : start;
  return [value, (next: T) => setKept({ value: next, timesCleared })] as const;
}

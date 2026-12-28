import { useEffect, type RefObject } from "react";
import { useWorkspace } from "../workspace/workspace.ts";

const FLASH_MS = 1500;

/** Scrolls to the scene that was asked for, and rings it for a moment. */
export function useReveal(ref: RefObject<HTMLElement | null>): void {
  const { revealed, doneRevealing } = useWorkspace().scenesLayout;
  useEffect(() => {
    if (!revealed) return;
    // The columns take their final size first.
    const timer = setTimeout(() => {
      const scene = ref.current?.querySelector(`[data-scene="${CSS.escape(revealed)}"]`);
      scene?.scrollIntoView({ block: "center", behavior: "smooth" });
      const ring = getComputedStyle(document.documentElement).getPropertyValue("--select");
      const boxShadow = `0 0 0 3px ${ring}`;
      scene?.animate([{ boxShadow }, { boxShadow, offset: 0.8 }, {}], FLASH_MS);
      doneRevealing();
    }, 80);
    return () => clearTimeout(timer);
  }, [ref, revealed, doneRevealing]);
}

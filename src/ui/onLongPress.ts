import type { PointerEvent } from "react";
import type { MenuPlace } from "./ContextMenu.tsx";

const HOLD_MS = 550;
const STILL_PX = 8;

/** Calls back when a finger stays down in one place. Touch screens have no right click. */
export function onLongPress(e: PointerEvent, act: (place: MenuPlace) => void): void {
  if (e.pointerType !== "touch") return;
  const { clientX: x, clientY: y } = e;
  const stop = new AbortController();
  const timer = setTimeout(() => {
    stop.abort();
    act({ x, y });
  }, HOLD_MS);
  stop.signal.addEventListener("abort", () => clearTimeout(timer));
  const { signal } = stop;
  const cancel = () => stop.abort();
  window.addEventListener("pointerup", cancel, { signal });
  window.addEventListener("pointercancel", cancel, { signal });
  window.addEventListener(
    "pointermove",
    (to) => {
      if (Math.hypot(to.clientX - x, to.clientY - y) > STILL_PX) cancel();
    },
    { signal },
  );
}

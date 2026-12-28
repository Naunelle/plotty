import { useLayoutEffect, type ReactNode } from "react";
import { useWorkspace } from "./workspace.ts";

/** Above the page, and below its menus. */
const LOWEST = 400;

/** Puts a window in front of the others when it opens, is clicked or gets the focus. */
export function Layer({ id, children }: { id: string; children: ReactNode }) {
  const { raise, of } = useWorkspace().layers;
  // Before the window is drawn, or it would show behind the others for a moment.
  useLayoutEffect(() => raise(id), [id, raise]);
  const events = { onPointerDownCapture: () => raise(id), onFocusCapture: () => raise(id) };
  return (
    <div style={{ position: "relative", zIndex: LOWEST + of(id) }} {...events}>
      {children}
    </div>
  );
}

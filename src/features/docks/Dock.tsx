import type { ComponentProps, ReactNode } from "react";
import type { DockSide } from "../../model/dockSides.ts";
import { ResizeEdge } from "../../ui/ResizeEdge.tsx";
import type { useSize } from "../../ui/useSize.ts";
import styles from "./Dock.module.css";

interface Edge extends ReturnType<typeof useSize> {
  min: number;
  max: number;
}

interface DockProps extends ComponentProps<"aside"> {
  label: string;
  /** Which column or row beside the view it has. */
  slot: "text" | "find";
  /** In the centre it lies over the view, and can't be resized. */
  side: DockSide | "centre";
  width: Edge;
  height: Edge;
  /** What goes beside its name. */
  tools: ReactNode;
}

/** A panel beside the view or below it. The view makes room for it. */
export function Dock({ label, slot, side, width, height, tools, children, ...rest }: DockProps) {
  return (
    <aside className={styles.dock} data-side={side} data-slot={slot} aria-label={label} {...rest}>
      {side === "right" && <ResizeEdge label="Width of the panel" grows="left" {...width} />}
      {side === "bottom" && <ResizeEdge label="Height of the panel" grows="up" {...height} />}
      <div className={styles.panel}>
        <header className={styles.head}>
          <h2>{label}</h2>
          {tools}
        </header>
        {children}
      </div>
    </aside>
  );
}

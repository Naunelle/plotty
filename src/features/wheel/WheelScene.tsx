import type { KeyboardEvent, ReactNode } from "react";
import { sector, type Wedge } from "../../model/wheel.ts";
import type { SceneSelection } from "../scenes/useSceneSelection.ts";
import { useSceneTarget } from "../workspace/useSceneTarget.ts";
import { useShownColours } from "../workspace/useShownColours.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Wheel.module.css";

export interface WheelSceneProps {
  wedge: Wedge;
  scenes: SceneSelection;
  onHover: (id: string | null) => void;
}

/** A scene's segment, on the ring or on the track, which can be chosen and opened. */
export function WheelScene({
  wedge,
  scenes,
  onHover,
  children,
}: WheelSceneProps & { children: ReactNode }) {
  const { card } = wedge;
  const { id } = card;
  const { sceneWindow, filters } = useWorkspace();
  const targetFor = useSceneTarget();
  const coloursOf = useShownColours();
  const isSelected = scenes.has(id);
  const own = scenes.propsFor(id);
  /** What a button does with these keys. With the scene selected, they belong to the selection. */
  const onKeyDown = (e: KeyboardEvent) => {
    if (isSelected || (e.key !== "Enter" && e.key !== " ")) return;
    e.preventDefault();
    if (e.key === "Enter") sceneWindow.open(id);
    else own.onClick(e);
  };
  return (
    <g
      {...targetFor(id)}
      {...own}
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- SVG paths cannot be children of an HTML button.
      role="button"
      tabIndex={0}
      aria-label={card.title || "Untitled"}
      aria-pressed={isSelected}
      className={styles.scene}
      data-dimmed={filters.dims(card)}
      style={coloursOf(card)}
      onKeyDown={onKeyDown}
      onDoubleClick={() => sceneWindow.open(id)}
      onMouseEnter={() => onHover(id)}
      onMouseLeave={() => onHover(null)}
    >
      <path d={sector(wedge)} />
      {children}
    </g>
  );
}

import { useState, type KeyboardEvent } from "react";
import { threadWeb } from "../../model/threadWeb.ts";
import { useStory } from "../../state/useProject.ts";
import { useThreadColours } from "../workspace/useThreadColours.ts";
import styles from "./Threads.module.css";
import type { LayoutProps } from "./ThreadsView.tsx";
import { useThreadScene } from "./useThreadScene.ts";

type Dot = ReturnType<typeof threadWeb>["dots"][number];

/** What a scene is to its thread. Where threads meet, their names tell them apart. */
const placeOf = ({ meets }: Dot) =>
  meets.length === 1
    ? meets[0].stop.label
    : meets.map(({ thread, stop }) => `${thread.data.name}: ${stop.label}`).join(", ");
const describe = (dot: Dot) => `${placeOf(dot)} — ${dot.title || "Untitled"}`;

/** Does what a button does with these keys, for parts of a drawing. */
const onPress = (act: () => void) => (e: KeyboardEvent) => {
  if (e.key !== "Enter" && e.key !== " ") return;
  e.preventDefault();
  act();
};

/** Each thread as a line. Lines meet at the scenes that they share. */
export function Web({ threads, isFaded, onOpen }: LayoutProps) {
  const { cards } = useStory();
  const colours = useThreadColours();
  const sceneOf = useThreadScene();
  const [shownId, show] = useState<string | null>(null);
  const positions = Object.fromEntries(cards.map((c, i) => [c.id, i]));
  const { lines, dots, width, height } = threadWeb(threads, positions);
  const shown = dots.find((d) => d.cardId === shownId);
  return (
    <div className={styles.web} style={{ width }}>
      <svg width={width} height={height} aria-label="Web of threads">
        {lines.map((line) => (
          <polyline
            key={line.thread.data.name}
            data-faded={isFaded(line.thread)}
            style={{ "--thread": colours.get(line.thread.data.name) }}
            points={line.dots.map(({ x, y }) => `${x},${y}`).join(" ")}
          />
        ))}
        {lines.map(({ thread, y }) => {
          const { name } = thread.data;
          return (
            <text
              key={name}
              x="8"
              y={y + 4}
              data-faded={isFaded(thread)}
              style={{ "--thread": colours.get(name) }}
              // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- SVG text cannot be a child of an HTML button.
              role="button"
              tabIndex={0}
              aria-label={`Edit thread ${name}`}
              onDoubleClick={() => onOpen(name)}
              onKeyDown={onPress(() => onOpen(name))}
            >
              <title>Double-click to edit</title>
              {name}
            </text>
          );
        })}
        {dots.map((dot) => {
          const { cardId, x, y, meets } = dot;
          const { open, props } = sceneOf(cardId);
          const isMeeting = meets.length > 1;
          return (
            <circle
              key={cardId}
              cx={x}
              cy={y}
              r={isMeeting ? 8 : 6}
              data-meeting={isMeeting}
              data-faded={meets.every((m) => isFaded(m.thread))}
              style={{ "--thread": colours.get(meets[0].thread.data.name) }}
              {...props}
              // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- SVG circles cannot be children of an HTML button.
              role="button"
              tabIndex={0}
              aria-label={describe(dot)}
              onKeyDown={onPress(open)}
              onMouseEnter={() => show(cardId)}
              onMouseLeave={() => show(null)}
              onFocus={() => show(cardId)}
              onBlur={() => show(null)}
            />
          );
        })}
      </svg>
      {shown && (
        <div className={styles.tip} role="tooltip" style={{ left: shown.x, top: shown.y }}>
          {describe(shown)}
        </div>
      )}
    </div>
  );
}

import { useThreadColours } from "../workspace/useThreadColours.ts";
import styles from "./Threads.module.css";
import type { LayoutProps } from "./ThreadsView.tsx";
import { useThreadScene } from "./useThreadScene.ts";

/** Each thread as a row of its scenes, from its Start to its End. */
export function Swimlanes({ threads, isFaded, onOpen }: LayoutProps) {
  const colours = useThreadColours();
  const sceneOf = useThreadScene();
  return threads.map((thread) => {
    const { name } = thread.data;
    const stops = thread.stops.list();
    return (
      <section
        key={name}
        className={styles.lane}
        aria-label={name}
        data-faded={isFaded(thread)}
        style={{ "--thread": colours.get(name) }}
      >
        <button
          type="button"
          className={styles.name}
          title="Double-click to edit"
          onDoubleClick={() => onOpen(name)}
          // Return is a click that no mouse made. It opens too, because a keyboard can't double-click.
          onClick={(e) => {
            if (e.detail === 0) onOpen(name);
          }}
        >
          <span className={styles.dot} />
          {name}
        </button>
        {stops.length === 0 && <span className={styles.none}>No links yet</span>}
        <ol>
          {stops.map(({ id, cardId, label, title }) => {
            const { chapter, props } = sceneOf(cardId);
            return (
              <li key={id}>
                <button type="button" title={chapter} {...props}>
                  {label} — {title || "Untitled"}
                </button>
              </li>
            );
          })}
        </ol>
      </section>
    );
  });
}

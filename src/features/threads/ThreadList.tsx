import type { Thread } from "../../model/thread.ts";
import { useProject } from "../../state/useProject.ts";
import { useThreadColours } from "../workspace/useThreadColours.ts";
import styles from "./Threads.module.css";

interface ThreadListProps {
  threads: Thread[];
  picked: string | null;
  onPick: (name: string) => void;
  onOpen: (name: string) => void;
}

/** The names of the threads, to pick one out, mark it as resolved or open it. */
export function ThreadList({ threads, picked, onPick, onOpen }: ThreadListProps) {
  const project = useProject();
  const colours = useThreadColours();
  return (
    <ul className={styles.list} aria-label="Threads">
      {threads.length === 0 && <li className={styles.none}>None</li>}
      {threads.map(({ data: { name, isResolved } }) => (
        <li key={name} data-picked={name === picked} data-resolved={isResolved}>
          <input
            type="checkbox"
            aria-label={`Resolved: ${name}`}
            title="Mark this thread as resolved"
            checked={isResolved}
            onChange={(e) => project.update((s) => s.threads.resolve(name, e.target.checked))}
          />
          <button
            type="button"
            className={styles.pick}
            aria-pressed={name === picked}
            title="Click to pick out this thread. Double-click to edit it"
            style={{ "--thread": colours.get(name) }}
            onClick={() => onPick(name)}
            onDoubleClick={() => onOpen(name)}
          >
            <span className={styles.dot} />
            {name}
          </button>
          <button
            type="button"
            className={styles.edit}
            aria-label={`Edit thread ${name}`}
            title="Edit thread"
            onClick={() => onOpen(name)}
          >
            ✎
          </button>
        </li>
      ))}
    </ul>
  );
}

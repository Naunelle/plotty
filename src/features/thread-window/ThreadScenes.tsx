import { useState, type ReactNode } from "react";
import { clickSelection } from "../../model/selection.ts";
import type { Thread } from "../../model/thread.ts";
import type { ThreadStop } from "../../model/traits/stops.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { NameInput } from "../../ui/NameInput.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./ThreadWindow.module.css";
import { useReadScenes } from "./useReadScenes.ts";

interface StopsProps {
  thread: Thread;
  /** What goes at the end of each row. */
  tool?: (stop: ThreadStop) => ReactNode;
}

/** The scenes of a thread. A click reads them in the text panel. */
function Stops({ thread, tool }: StopsProps) {
  const { selection } = useWorkspace();
  const readScenes = useReadScenes();
  const stops = thread.stops.list();
  const order = stops.map((s) => s.cardId);
  // Only what is selected here counts, not what was selected in another view.
  const ids = selection.ids.filter((id) => order.includes(id));
  if (stops.length === 0) return <p className={styles.none}>None yet.</p>;
  return (
    <ul className={styles.stops}>
      {stops.map((stop) => (
        <li key={stop.id} data-selected={ids.includes(stop.cardId)}>
          <button
            type="button"
            aria-pressed={ids.includes(stop.cardId)}
            title="Click to read this scene in the text panel. Cmd/Ctrl-click or Shift-click to show several scenes together."
            onClick={(e) =>
              readScenes(clickSelection({ ids, anchor: selection.anchor }, stop.cardId, e, order))
            }
          >
            <span>{stop.label}</span> {stop.title || "Untitled"}
          </button>
          {tool?.(stop)}
        </li>
      ))}
    </ul>
  );
}

/** The scenes of a thread, where they can also be added and taken out. */
export function EditableScenes({ thread }: { thread: Thread }) {
  const project = useProject();
  const { name } = thread.data;
  return (
    <div className={styles.scenes}>
      <Stops
        thread={thread}
        tool={({ id, cardId, title }) => (
          <button
            type="button"
            aria-label={`Take ${title || "Untitled"} out of the thread`}
            title="Take this scene out of the thread"
            onClick={() => project.update((s) => s.threads.unlink(cardId, id))}
          >
            ×
          </button>
        )}
      />
      <AddScene thread={thread} />
      <NewScene name={name} />
      <p className={styles.hint}>
        Unplaced cards show up in Scenes (Detail → Unplaced, and the Overview unplaced column) until
        you place them in a chapter.
      </p>
    </div>
  );
}

/** The scenes of a thread, to read only. */
export function ReadableScenes({ thread }: { thread: Thread }) {
  return (
    <div className={styles.scenes}>
      <Stops thread={thread} />
      <p className={styles.hint}>Switch to Swimlanes to add or change links.</p>
    </div>
  );
}

function AddScene({ thread }: { thread: Thread }) {
  const project = useProject();
  const { cards } = useStory();
  const [chosen, setChosen] = useState("");
  const { name, links } = thread.data;
  const others = cards.filter((c) => !links.some((l) => l.cardId === c.id));
  return (
    <div className={styles.add}>
      <select aria-label="Scene to add" value={chosen} onChange={(e) => setChosen(e.target.value)}>
        <option value="">Choose a scene...</option>
        {others.map((c) => (
          <option key={c.id} value={c.id}>
            {c.title || "Untitled"}
          </option>
        ))}
      </select>
      <Button
        onClick={() => {
          if (chosen) project.update((s) => s.threads.link(chosen, name));
          setChosen("");
        }}
      >
        + Add scene
      </Button>
    </div>
  );
}

/** Makes a scene in the last chapter, and adds it to the thread. */
function NewScene({ name }: { name: string }) {
  const project = useProject();
  const { chapters } = useStory();
  const [isNaming, setNaming] = useState(false);
  if (!isNaming) return <Button onClick={() => setNaming(true)}>+ New unplaced card</Button>;
  return (
    <NameInput
      label="Title of the new card"
      placeholder="Card title"
      onName={(title) =>
        project.update((s) => s.threads.addNewScene(name, title, chapters.at(-1)?.id ?? null))
      }
      onDone={() => setNaming(false)}
    />
  );
}

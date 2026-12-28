import { useId, useState } from "react";
import type { Card } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import styles from "./SceneFields.module.css";

const ROLE_NAMES = new Map([
  ["setup", "Start"],
  ["step", "Step"],
  ["payoff", "End"],
]);

/** The threads that run through a scene. */
export function SceneThreads({ card }: { card: Card }) {
  const project = useProject();
  const { threads } = useStory();
  const [name, setName] = useState("");
  const listId = useId();
  return (
    <div className={styles.threads}>
      {card.tags
        .filter((t) => t.type === "Thread")
        .map(({ id, note, role = "" }) => (
          <span key={id} className={styles.thread}>
            Thread: {note} ({ROLE_NAMES.get(role) ?? "…"})
            <button
              type="button"
              aria-label={`Remove from thread ${note}`}
              title="Take this scene out of the thread"
              onClick={() => project.update((s) => s.threads.unlink(card.id, id))}
            >
              ×
            </button>
          </span>
        ))}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          project.update((s) => s.threads.link(card.id, name));
          setName("");
        }}
      >
        <input
          list={listId}
          aria-label="Thread name"
          placeholder="thread name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <datalist id={listId}>
          {threads.map((thread) => (
            <option key={thread}>{thread}</option>
          ))}
        </datalist>
        <Button
          onClick={(e) => {
            e.currentTarget.form?.requestSubmit();
          }}
        >
          + Add
        </Button>
      </form>
    </div>
  );
}

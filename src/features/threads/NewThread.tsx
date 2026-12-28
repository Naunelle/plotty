import { useId, useState } from "react";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import styles from "./Threads.module.css";

/** Asks for the name of a new thread. */
export function NewThread({ onClose }: { onClose: () => void }) {
  const project = useProject();
  const { threads } = useStory();
  const [name, setName] = useState("");
  const [isRefused, setRefused] = useState(false);
  const formId = useId();
  const errorId = useId();
  return (
    <Dialog
      title="New thread"
      onClose={onClose}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <button type="submit" form={formId} className={styles.addButton}>
            Add
          </button>
        </>
      }
    >
      <form
        id={formId}
        className={styles.form}
        onSubmit={(e) => {
          e.preventDefault();
          if (!name.trim()) return;
          if (threads.includes(name.trim())) {
            setRefused(true);
            return;
          }
          project.update((s) => s.threads.add(name));
          onClose();
        }}
      >
        <label>
          Name
          <input
            data-first-focus
            aria-invalid={isRefused}
            aria-describedby={isRefused ? errorId : undefined}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              setRefused(false);
            }}
          />
        </label>
        {isRefused && (
          <p id={errorId} role="alert">
            A thread with that name already exists.
          </p>
        )}
      </form>
    </Dialog>
  );
}

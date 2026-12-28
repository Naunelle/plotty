import { useState } from "react";
import type { Story } from "../../model/story.ts";
import { useProject } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import styles from "./Threads.module.css";

const CHOICES = [
  {
    label: "Clear links only",
    about: "Removes the connections between scenes. Thread names stay, so you can re-link later.",
    clear: (story: Story) => story.threads.clearLinks(),
  },
  {
    label: "Clear hubs & links",
    about: "Removes the links above and deletes the threads themselves from the library.",
    clear: (story: Story) => story.threads.clear(),
  },
];

interface ClearThreadsProps {
  onClear: () => void;
  onClose: () => void;
}

/** Asks what to take away from every thread. */
export function ClearThreads({ onClear, onClose }: ClearThreadsProps) {
  const project = useProject();
  const [choice, setChoice] = useState(CHOICES[0]);
  return (
    <Dialog
      title="Clear Threads"
      onClose={onClose}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            kind="danger"
            onClick={() => {
              project.update(choice.clear);
              onClear();
              onClose();
            }}
          >
            {choice.label}
          </Button>
        </>
      }
    >
      <p>This can’t be undone. Choose what to remove:</p>
      <fieldset className={styles.choices} aria-label="What to remove">
        {CHOICES.map((option) => (
          <label key={option.label} data-chosen={option === choice}>
            <input
              type="radio"
              name="clear-threads"
              checked={option === choice}
              onChange={() => setChoice(option)}
            />
            <b>{option.label}</b>
            <small>{option.about}</small>
          </label>
        ))}
      </fieldset>
    </Dialog>
  );
}

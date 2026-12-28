import { useState } from "react";
import { freshDefaultCards } from "../../model/cards.ts";
import type { Card } from "../../model/types.ts";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import styles from "./StartOver.module.css";

type FirstScenes = (chapterId: string) => Card[];

const STARTS: { label: string; firstScenes: FirstScenes }[] = [
  { label: "The default starter scenes", firstScenes: freshDefaultCards },
  { label: "A blank project (no scenes)", firstScenes: () => [] },
];

export function StartOver({ onStart }: { onStart: (firstScenes: FirstScenes) => void }) {
  const [isAsking, setAsking] = useState(false);
  return (
    <>
      <Button
        kind="restart"
        title="Clear everything and start again"
        onClick={() => setAsking(true)}
      >
        Start Over
      </Button>
      {isAsking && (
        <StartOverDialog
          onClose={() => setAsking(false)}
          onStart={(firstScenes) => {
            setAsking(false);
            onStart(firstScenes);
          }}
        />
      )}
    </>
  );
}

function StartOverDialog({
  onClose,
  onStart,
}: {
  onClose: () => void;
  onStart: (firstScenes: FirstScenes) => void;
}) {
  const [start, setStart] = useState(STARTS[0]);
  return (
    <Dialog
      title="Start Over"
      onClose={onClose}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button kind="danger" onClick={() => onStart(start.firstScenes)}>
            Start Over
          </Button>
        </>
      }
    >
      <p>
        This clears all current data: chapters, cards, characters, threads, everything. Export first
        if you want to keep a copy.
      </p>
      <fieldset className={styles.choices}>
        <legend>Then start with:</legend>
        {STARTS.map((option) => (
          <label key={option.label}>
            <input
              type="radio"
              name="start-with"
              checked={option === start}
              onChange={() => setStart(option)}
            />
            {option.label}
          </label>
        ))}
      </fieldset>
    </Dialog>
  );
}

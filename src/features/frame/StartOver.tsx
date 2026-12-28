import { useState, type ComponentType } from "react";
import { freshDefaultCards } from "../../model/cards.ts";
import type { Card } from "../../model/types.ts";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import { ImportManuscript } from "../manuscript/ImportManuscript.tsx";
import styles from "./StartOver.module.css";

type FirstScenes = (chapterId: string) => Card[];

interface Start {
  label: string;
  firstScenes: FirstScenes;
  /** What to do next in the new story. */
  Next: ComponentType<{ onClose: () => void }>;
}

const Nothing = () => null;

const STARTS: Start[] = [
  { label: "The default starter scenes", firstScenes: freshDefaultCards, Next: Nothing },
  { label: "A blank project (no scenes)", firstScenes: () => [], Next: Nothing },
  {
    label: "Scenes imported from Scrivener",
    firstScenes: () => [],
    Next: ImportManuscript,
  },
];

export function StartOver({ onStart }: { onStart: (firstScenes: FirstScenes) => void }) {
  const [isAsking, setAsking] = useState(false);
  const [started, setStarted] = useState<Start | null>(null);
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
          onStart={(start) => {
            setAsking(false);
            onStart(start.firstScenes);
            setStarted(start);
          }}
        />
      )}
      {started && <started.Next onClose={() => setStarted(null)} />}
    </>
  );
}

function StartOverDialog({
  onClose,
  onStart,
}: {
  onClose: () => void;
  onStart: (start: Start) => void;
}) {
  const [start, setStart] = useState(STARTS[0]);
  return (
    <Dialog
      title="Start Over"
      onClose={onClose}
      actions={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button kind="danger" onClick={() => onStart(start)}>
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

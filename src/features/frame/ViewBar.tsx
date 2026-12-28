import { useState } from "react";
import type { Card } from "../../model/types.ts";
import { fmtWords } from "../../model/words.ts";
import { useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { SceneTools } from "./SceneTools.tsx";
import styles from "./WordMeter.module.css";

const wordsIn = (cards: Card[]) => cards.reduce((n, card) => n + (card.words ?? 0), 0);

/** Names the open view and shows how far the story has come. */
export function ViewBar({ view, onOpenCount }: { view: string; onOpenCount: () => void }) {
  return (
    <div className={styles.bar}>
      <span>This view</span>
      <b>{view}</b>
      <SceneTools view={view} />
      <WordMeter onOpenCount={onOpenCount} />
    </div>
  );
}

function WordMeter({ onOpenCount }: { onOpenCount: () => void }) {
  const { cards, wordGoal } = useStory();
  const [withUnplaced, setWithUnplaced] = useState(false);
  const all = wordsIn(cards);
  const placed = wordsIn(cards.filter((c) => c.act));
  const total = withUnplaced ? all : placed;
  const skipped = all - total;
  const goal = wordGoal ?? 0;
  const percent = goal > 0 ? Math.round((total / goal) * 100) : 0;
  return (
    <div className={styles.meter}>
      <span>
        <b className={styles.total}>{fmtWords(total)}</b>
        {goal > 0 && ` / ${fmtWords(goal)}`} words
      </span>
      {goal > 0 && (
        <>
          <progress aria-label="Words towards the goal" max={goal} value={Math.min(total, goal)} />
          <span>{percent}%</span>
        </>
      )}
      <label title="Words in scenes that have no part yet are left out of the total until the scene is placed">
        <input
          type="checkbox"
          checked={withUnplaced}
          onChange={(e) => setWithUnplaced(e.target.checked)}
        />
        Include unplaced{skipped > 0 && ` (+${fmtWords(skipped)} not counted)`}
      </label>
      <Button onClick={onOpenCount}>Word count</Button>
    </div>
  );
}

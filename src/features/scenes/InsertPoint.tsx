import { blankCard } from "../../model/cards.ts";
import type { Story } from "../../model/story.ts";
import type { Card } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import styles from "./InsertPoint.module.css";

interface InsertPointProps {
  chapterId: string | null;
  act: number | null;
  insert: (story: Story, card: Card) => Story;
}

/** A gap between scenes, with a button for a new one. */
export function InsertPoint({ chapterId, act, insert }: InsertPointProps) {
  const project = useProject();
  return (
    <div className={styles.gap}>
      <button
        type="button"
        aria-label="Insert card here"
        title="Insert card here"
        onClick={() =>
          project.update((s) => insert(s, blankCard({ title: "New Card", chapterId, act })))
        }
      >
        +
      </button>
    </div>
  );
}

import { useMemo } from "react";
import { Story } from "../../model/story.ts";
import type { Card } from "../../model/types.ts";
import { useStory } from "../../state/useProject.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Count.module.css";
import { SceneRow } from "./SceneRow.tsx";

interface SceneTableProps {
  scenes: Card[];
  /** The target of a scene: its own, or its share of the goal. */
  shareOf: (card: Card) => number | null;
}

export function SceneTable({ scenes, shareOf }: SceneTableProps) {
  const story = useStory();
  const places = useMemo(() => new Story(story).order.places(), [story]);
  const { counts } = useWorkspace().wordCount;
  const longest = Math.max(1, ...scenes.map((c) => c.words ?? 0));
  return (
    <div className={styles.scroller}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">Scene</th>
            <th scope="col">Chapter</th>
            <th scope="col">Words</th>
            <th scope="col">Target</th>
            <th scope="col">Progress</th>
          </tr>
        </thead>
        <tbody>
          {scenes.map((card) => (
            <SceneRow
              key={card.id}
              card={card}
              chapter={places.get(card.id)?.chapter}
              isCounted={counts(card)}
              target={shareOf(card)}
              longest={longest}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

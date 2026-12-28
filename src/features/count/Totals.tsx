import type { ReactNode } from "react";
import type { WordStats } from "../../model/types.ts";
import { fmtWords, parseWords } from "../../model/words.ts";
import { useProject } from "../../state/useProject.ts";
import styles from "./Count.module.css";

/** The words of the whole book, and its goal. */
export function Totals({ stats }: { stats: WordStats }) {
  const project = useProject();
  const { total, goal, remaining, writtenCount } = stats;
  return (
    <dl className={styles.totals}>
      <Figure name="Total">{fmtWords(total)}</Figure>
      <Figure name="Goal">
        <input
          type="number"
          min="0"
          aria-label="Goal"
          placeholder="not set"
          value={goal || ""}
          onChange={(e) =>
            project.update((story) => story.with({ wordGoal: parseWords(e.target.value) }))
          }
        />
      </Figure>
      <Figure name="Remaining">{goal ? fmtWords(remaining) : null}</Figure>
      <Figure name="Avg per written scene">
        {writtenCount ? fmtWords(total / writtenCount) : null}
      </Figure>
    </dl>
  );
}

function Figure({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div>
      <dt>{name}</dt>
      <dd data-none={children === null}>{children ?? "—"}</dd>
    </div>
  );
}

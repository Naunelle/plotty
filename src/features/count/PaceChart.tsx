import { runningTotals } from "../../model/story/wordBudget.ts";
import type { Card } from "../../model/types.ts";
import styles from "./Count.module.css";

const WIDTH = 640;
const HEIGHT = 90;
const MARGIN = 10;

/** How the words add up over the book, beside an even pace to the goal. */
export function PaceChart({ counted, goal }: { counted: Card[]; goal: number }) {
  const totals = runningTotals(counted);
  const last = totals.length - 1;
  const highest = Math.max(goal, totals[last] ?? 0);
  if (last < 1 || highest === 0) return null;
  const x = (i: number) => MARGIN + (i / last) * (WIDTH - 2 * MARGIN);
  const y = (words: number) => HEIGHT - MARGIN - (words / highest) * (HEIGHT - 2 * MARGIN);
  const title = `Cumulative words by scene order${goal > 0 ? " vs. even pace to goal" : ""}`;
  return (
    <figure className={styles.chart}>
      <figcaption>{title}</figcaption>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={title}>
        {goal > 0 && (
          <line
            className={styles.pace}
            x1={x(0)}
            y1={y(goal / totals.length)}
            x2={x(last)}
            y2={y(goal)}
          />
        )}
        <polyline
          className={styles.words}
          points={totals.map((words, i) => `${x(i)},${y(words)}`).join(" ")}
        />
      </svg>
    </figure>
  );
}

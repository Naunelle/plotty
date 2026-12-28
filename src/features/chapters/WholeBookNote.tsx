import { scopeIds } from "../../model/cards.ts";
import type { ChapterScope } from "../../model/types.ts";
import styles from "./WholeBookNote.module.css";

/** Goes above a view that always shows the whole book, while chapters are chosen. */
export function WholeBookNote({ scope }: { scope: ChapterScope }) {
  if (scopeIds(scope) === null) return null;
  return (
    <p className={styles.note}>
      This is the whole book. The chapters you chose above only narrow the other views.
    </p>
  );
}

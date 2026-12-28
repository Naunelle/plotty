import type { ReactNode } from "react";
import { scopeIds } from "../../model/cards.ts";
import type { ChapterScope } from "../../model/types.ts";
import styles from "./WholeBookNote.module.css";

interface WholeBookNoteProps {
  scope: ChapterScope;
  children?: ReactNode;
}

/** Goes above what always covers the whole book, while chapters are chosen. */
export function WholeBookNote({
  scope,
  children = "This is the whole book. The chapters you chose above only narrow the other views.",
}: WholeBookNoteProps) {
  return scopeIds(scope) === null ? null : <p className={styles.note}>{children}</p>;
}

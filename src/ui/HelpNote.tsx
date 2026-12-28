import { useContext, type ReactNode } from "react";
import styles from "./HelpNote.module.css";
import { HelpContext } from "./helpContext.ts";

/** An explanation that shows only while help is on. */
export function HelpNote({ children }: { children: ReactNode }) {
  return useContext(HelpContext) ? <p className={styles.note}>{children}</p> : null;
}

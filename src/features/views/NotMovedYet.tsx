import { TagFilterNote } from "../tags/TagFilterNote.tsx";
import styles from "./NotMovedYet.module.css";

/** Stands in for a view of the original app that isn't here yet. */
export function NotMovedYet({ name }: { name: string }) {
  return (
    <>
      <TagFilterNote />
      <section className={styles.notice} aria-label={name}>
        <h2>{name} isn’t here yet</h2>
        <p>
          This part of Story Shape is still being rebuilt. Everything your story keeps for it stays
          in the story, and is saved when you export.
        </p>
      </section>
    </>
  );
}

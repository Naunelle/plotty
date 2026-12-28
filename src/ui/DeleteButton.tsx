import styles from "./DeleteButton.module.css";
import { useSecondClick } from "./useSecondClick.ts";

/** Deletes on a second click, soon after the first. */
export function DeleteButton({ label, onDelete }: { label: string; onDelete: () => void }) {
  const { isArmed, click } = useSecondClick(onDelete);
  const title = isArmed ? `Click again to confirm — ${label}` : label;
  return (
    <button
      type="button"
      className={styles.delete}
      data-armed={isArmed}
      aria-label={title}
      title={title}
      onClick={click}
    >
      <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
        <circle cx="10" cy="10" r="10" />
        <path d="M6.5 6.5L13.5 13.5M13.5 6.5L6.5 13.5" />
      </svg>
    </button>
  );
}

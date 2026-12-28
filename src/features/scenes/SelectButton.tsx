import styles from "./SelectButton.module.css";

interface SelectButtonProps {
  title: string;
  isSelected: boolean;
}

/** Chooses a scene from the keyboard. With a mouse, the whole scene can be clicked. */
export function SelectButton({ title, isSelected }: SelectButtonProps) {
  return (
    <button
      type="button"
      className={styles.select}
      data-selects
      aria-label={`Select ${title || "Untitled"}`}
      aria-pressed={isSelected}
    />
  );
}

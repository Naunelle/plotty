import type { ReactNode } from "react";
import type { TagData } from "../../model/types.ts";
import styles from "./Tags.module.css";
import { useTagColour } from "./useTagColour.ts";

/** A tag's name in its colour, with room for a button after it. */
export function TagChip({ tag, children }: { tag: TagData; children?: ReactNode }) {
  const colourOf = useTagColour();
  return (
    <span className={styles.chip} style={colourOf(tag)}>
      {tag.name}
      {children}
    </span>
  );
}

interface RemoveProps {
  label: string;
  title: string;
  onRemove: () => void;
}

/** The × in a chip. */
export function RemoveFromChip({ label, title, onRemove }: RemoveProps) {
  return (
    <button
      type="button"
      className={styles.remove}
      aria-label={label}
      title={title}
      onClick={onRemove}
    >
      ×
    </button>
  );
}

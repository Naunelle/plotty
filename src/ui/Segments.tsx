import styles from "./Segments.module.css";

interface SegmentsProps<Id extends string> {
  label: string;
  options: readonly { id: Id; label: string }[];
  current: Id;
  onChoose: (id: Id) => void;
}

/** A few choices side by side, of which one is on. */
export function Segments<Id extends string>({
  label,
  options,
  current,
  onChoose,
}: SegmentsProps<Id>) {
  return (
    <fieldset className={styles.segments} aria-label={label}>
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={option.id === current}
          onClick={() => onChoose(option.id)}
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}

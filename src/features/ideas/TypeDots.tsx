import { IDEA_TYPES } from "../../model/ideas.ts";
import styles from "./Ideas.module.css";
import { useIdeaColours } from "./useIdeaColours.ts";

interface TypeDotsProps {
  label: string;
  current: string;
  onChoose: (type: string) => void;
}

/** The types an idea can have, as coloured dots, and the name of the chosen one. */
export function TypeDots({ label, current, onChoose }: TypeDotsProps) {
  const coloursOf = useIdeaColours();
  return (
    <fieldset className={styles.types} aria-label={label}>
      {IDEA_TYPES.map(({ name }) => (
        <button
          key={name}
          type="button"
          title={name}
          aria-label={name}
          aria-pressed={name === current}
          style={coloursOf({ type: name })}
          onClick={() => onChoose(name)}
        />
      ))}
      <span>{current}</span>
    </fieldset>
  );
}

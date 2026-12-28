import styles from "./ColoursWindow.module.css";

interface PaletteProps {
  rows: string[][];
  /** Names for colours that have one. The others go by their code. */
  names?: Map<string, string>;
  current: string | null;
  disabled?: boolean;
  onChoose: (hex: string) => void;
}

/** Shows colours as they are, in every look, because they are what is being chosen. */
export function Palette({ rows, names, current, disabled, onChoose }: PaletteProps) {
  return (
    <fieldset className={styles.palette} disabled={disabled}>
      {rows.flat().map((hex) => {
        const name = names?.get(hex) ?? hex;
        return (
          <button
            key={hex}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={hex === current}
            style={{ background: hex }}
            onClick={() => onChoose(hex)}
          />
        );
      })}
    </fieldset>
  );
}

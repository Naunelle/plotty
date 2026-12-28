import { LOOKS, useLook } from "../../theme/looks.ts";
import styles from "./Header.module.css";

export function LookSwitch({ onChange }: { onChange: (id: string) => void }) {
  const current = useLook();
  return (
    <span className={styles.looks}>
      {LOOKS.map((look) => (
        <button
          key={look.id}
          type="button"
          aria-pressed={look === current}
          title="Switch the look of the whole tool: Paper (default) or Neon (dark)"
          onClick={() => onChange(look.id)}
        >
          {look.label}
        </button>
      ))}
    </span>
  );
}

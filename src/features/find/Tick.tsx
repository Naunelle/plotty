import type { ReactNode } from "react";
import styles from "./Find.module.css";

interface TickProps {
  isOn: boolean;
  onChange: (isOn: boolean) => void;
  children: ReactNode;
}

export function Tick({ isOn, onChange, children }: TickProps) {
  return (
    <label className={styles.tick}>
      <input type="checkbox" checked={isOn} onChange={(e) => onChange(e.target.checked)} />
      <span>{children}</span>
    </label>
  );
}

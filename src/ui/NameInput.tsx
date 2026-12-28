import { useEffect, useRef, useState } from "react";
import styles from "./NameInput.module.css";

interface NameInputProps {
  label: string;
  initial?: string;
  placeholder?: string;
  /** Called with a name that isn't empty. */
  onName: (name: string) => void;
  /** Called when naming is over, with or without a name. */
  onDone: () => void;
}

/** A name typed in place. Enter or leaving the field keeps it, Escape doesn't. */
export function NameInput({ label, initial = "", placeholder, onName, onDone }: NameInputProps) {
  const [value, setValue] = useState(initial);
  const input = useRef<HTMLInputElement>(null);
  const cancelled = useRef(false);

  useEffect(() => input.current?.select(), []);

  return (
    <input
      ref={input}
      className={styles.input}
      aria-label={label}
      placeholder={placeholder}
      value={value}
      onChange={(e) => setValue(e.target.value)}
      onKeyDown={(e) => {
        cancelled.current = e.key === "Escape";
        // Or it would close the dialog around the field too.
        if (cancelled.current) e.preventDefault();
        if (e.key === "Escape" || e.key === "Enter") e.currentTarget.blur();
      }}
      onBlur={() => {
        const name = value.trim();
        if (name && !cancelled.current) onName(name);
        onDone();
      }}
    />
  );
}

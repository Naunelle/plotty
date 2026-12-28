import { useState, type RefObject } from "react";
import styles from "./Ideas.module.css";
import { TypeDots } from "./TypeDots.tsx";

interface CaptureProps {
  field: RefObject<HTMLInputElement | null>;
  onAdd: (idea: { text: string; type: string }) => void;
}

/** Return adds an idea, and the field is ready for the next one. */
export function Capture({ field, onAdd }: CaptureProps) {
  const [words, setWords] = useState("");
  const [type, setType] = useState("Event");
  return (
    <form
      className={styles.capture}
      onSubmit={(e) => {
        e.preventDefault();
        const text = words.trim();
        if (!text) return;
        onAdd({ text, type });
        setWords("");
      }}
    >
      <input
        ref={field}
        value={words}
        aria-label="New idea"
        placeholder="Type an idea and press Enter"
        onChange={(e) => setWords(e.target.value)}
      />
      <TypeDots label="Type of the next idea" current={type} onChoose={setType} />
    </form>
  );
}

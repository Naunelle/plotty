import { useId } from "react";
import type { Card } from "../../model/types.ts";
import styles from "./SceneFields.module.css";
import { WordsInput } from "./WordsInput.tsx";

export function WordsField({ card }: { card: Card }) {
  const id = useId();
  return (
    <label className={styles.words} htmlFor={id}>
      Words
      <WordsInput id={id} card={card} />
    </label>
  );
}

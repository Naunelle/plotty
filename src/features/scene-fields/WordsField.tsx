import type { Card } from "../../model/types.ts";
import { parseWords } from "../../model/words.ts";
import styles from "./SceneFields.module.css";
import { useSceneChange } from "./useSceneChange.ts";

export function WordsField({ card }: { card: Card }) {
  const change = useSceneChange(card.id);
  return (
    <label className={styles.words}>
      Words
      <input
        type="number"
        min="0"
        value={card.words ?? ""}
        onChange={(e) => change((scene) => scene.with({ words: parseWords(e.target.value) }))}
      />
    </label>
  );
}

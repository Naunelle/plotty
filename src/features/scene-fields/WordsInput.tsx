import { Scene } from "../../model/scene.ts";
import type { Card } from "../../model/types.ts";
import { parseWords } from "../../model/words.ts";
import { useSceneChange } from "./useSceneChange.ts";

/** The number of words in a scene. It can be typed only while the scene has no text of its own. */
export function WordsInput({ card, id }: { card: Card; id: string }) {
  const change = useSceneChange(card.id);
  const isCounted = new Scene(card).draft.isCounted();
  return (
    <input
      id={id}
      type="number"
      min="0"
      readOnly={isCounted}
      title={isCounted ? "Counted from the scene’s text" : undefined}
      value={card.words ?? ""}
      onChange={(e) => change((scene) => scene.with({ words: parseWords(e.target.value) }))}
    />
  );
}

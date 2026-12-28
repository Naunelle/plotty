import type { Card } from "../../model/types.ts";
import { useShownColours } from "../workspace/useShownColours.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./SceneFields.module.css";
import { useSceneChange } from "./useSceneChange.ts";

/* The parts that go at the top of a scene. */

export function PlacedSelect({ card }: { card: Card }) {
  const change = useSceneChange(card.id);
  return (
    <select
      className={styles.placed}
      data-placed={!!card.act}
      aria-label="Placed or unplaced"
      value={card.act ? "1" : ""}
      onChange={(e) => change((scene) => scene.with({ act: e.target.value ? 1 : null }))}
    >
      <option value="">Unplaced</option>
      <option value="1">Placed</option>
    </select>
  );
}

export function MajorStar({ card }: { card: Card }) {
  return card.major ? <span title="Major turning point">★</span> : null;
}

export function TitleField({ card }: { card: Card }) {
  const change = useSceneChange(card.id);
  return (
    <input
      className={styles.title}
      aria-label="Scene title"
      value={card.title}
      onChange={(e) => change((scene) => scene.title.rename(e.target.value))}
    />
  );
}

export function ColourButton({ card }: { card: Card }) {
  const { colours } = useWorkspace();
  const coloursOf = useShownColours();
  return (
    <button
      type="button"
      className={styles.colour}
      data-own={!!card.customColor}
      style={coloursOf(card)}
      aria-label="Scene colour"
      title="Scene colour: opens the Colours window"
      onClick={() => colours.show("scene", card.id)}
    />
  );
}

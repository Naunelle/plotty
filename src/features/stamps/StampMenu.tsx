import { useState } from "react";
import { Scene } from "../../model/scene.ts";
import { STICKER_TYPES } from "../../model/stickers.ts";
import type { Card } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import { usePopup } from "../../ui/usePopup.ts";
import styles from "./Stamps.module.css";
import { useStampColours } from "./useStampColours.ts";

/** Adds stamps to one scene, or takes them off. */
export function StampMenu({ card }: { card: Card }) {
  const project = useProject();
  const popup = usePopup<HTMLSpanElement>();
  const [label, setLabel] = useState("");
  const coloursOf = useStampColours();
  const { stickers } = new Scene(card);
  const change = (next: (scene: Scene) => Scene) => {
    project.update((s) => s.scenes.change([card.id], next));
    popup.close();
  };
  return (
    <span ref={popup.ref} className={styles.menuPlace}>
      <button
        type="button"
        className={styles.add}
        aria-expanded={popup.isOpen}
        title="Add or remove stamps on this scene"
        onClick={popup.toggle}
      >
        + Stamp
      </button>
      {popup.isOpen && (
        <div className={styles.menu}>
          {STICKER_TYPES.map((type) => (
            <button
              key={type.k}
              type="button"
              aria-label={`${type.n} stamp`}
              aria-pressed={stickers.has(type.k)}
              style={coloursOf(type)}
              onClick={() => change((scene) => scene.stickers.toggle(type.k, label))}
            >
              <span>{type.g}</span>
              {stickers.has(type.k) && <span>✓</span>}
            </button>
          ))}
          <input
            value={label}
            aria-label="Stamp text"
            placeholder="Stamp text (for Aa)"
            onChange={(e) => setLabel(e.target.value)}
            onKeyDown={(e) => {
              if (e.key !== "Enter" || !label.trim()) return;
              e.preventDefault();
              change((scene) => scene.stickers.remove("t").stickers.toggle("t", label));
              setLabel("");
            }}
          />
        </div>
      )}
    </span>
  );
}

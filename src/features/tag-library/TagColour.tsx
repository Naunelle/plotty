import { TAG_COLOURS, normColour } from "../../model/colours.ts";
import type { TagData } from "../../model/types.ts";
import { useProject } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { usePopup } from "../../ui/usePopup.ts";
import { Palette } from "../colours/Palette.tsx";
import { useTagColour } from "../tags/useTagColour.ts";
import styles from "./TagLibrary.module.css";

const NAMES = new Map(
  ["Blue", "Green", "Pink", "Yellow", "Grey", "Orange"].map((name, i) => [TAG_COLOURS[i], name]),
);

/** One of a few colours, or any other. */
export function TagColour({ tag }: { tag: TagData }) {
  const project = useProject();
  const colourOf = useTagColour();
  const { isOpen, toggle, close, ref } = usePopup<HTMLSpanElement>();
  const recolour = (colour: string) => project.update((s) => s.tags.update(tag.id, { colour }));
  const current = normColour(tag.colour);
  return (
    <span ref={ref} className={styles.colour}>
      <Button aria-expanded={isOpen} onClick={toggle}>
        <span className={styles.dot} style={colourOf(tag)} /> Colour ▾
      </Button>
      {isOpen && (
        <span className={styles.popup}>
          <Palette
            rows={[TAG_COLOURS]}
            names={NAMES}
            current={current}
            onChoose={(hex) => {
              recolour(hex);
              close();
            }}
          />
          <input
            type="color"
            aria-label="Any colour"
            title="Pick any colour"
            value={current ?? TAG_COLOURS[0]}
            onChange={(e) => recolour(e.target.value)}
          />
        </span>
      )}
    </span>
  );
}

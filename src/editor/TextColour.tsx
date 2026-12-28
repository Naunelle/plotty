import { useState, type ComponentProps } from "react";
import { STRIP_NAMES, TEXT_COLOURS } from "../model/palettes.ts";
import { useSetting } from "../state/useSetting.ts";
import { colourStripSetting } from "../storage/settings.ts";
import { Button } from "../ui/Button.tsx";
import styles from "./TextToolbar.module.css";
import type { TextTools } from "./textTools.ts";

interface TextColourProps {
  tool: (
    use: (tools: TextTools) => void,
  ) => Pick<ComponentProps<"button">, "onMouseDown" | "onClick">;
  onMore: () => void;
}

const QUICK_COLOURS = TEXT_COLOURS.filter(([name]) => STRIP_NAMES.includes(name));

/** Colours for the selected text: a few in the toolbar if the writer wants them, and the rest in a window. */
export function TextColour({ tool, onMore }: TextColourProps) {
  const [hasStrip, setStrip] = useSetting(colourStripSetting);
  const [last, setLast] = useState("#B3261E");
  return (
    <span className={styles.colours}>
      <Button
        title="Text colour: opens the Colours window for the selected text"
        aria-label="Text colour"
        {...tool(onMore)}
      >
        <span className={styles.letter} style={{ borderColor: last }}>
          A
        </span>
      </Button>
      <Button
        title={
          hasStrip
            ? "Hide the quick colours"
            : "Keep quick colours on show in the toolbar, one click each"
        }
        aria-label="Quick colours"
        aria-expanded={hasStrip}
        {...tool(() => setStrip(!hasStrip))}
      >
        {hasStrip ? "◂" : "▸"}
      </Button>
      {hasStrip &&
        QUICK_COLOURS.map(([name, hex]) => (
          <button
            key={hex}
            type="button"
            className={styles.swatch}
            title={name}
            aria-label={name}
            data-last={last === hex}
            style={{ background: hex }}
            {...tool((tools) => {
              setLast(hex);
              tools.colour(hex);
            })}
          />
        ))}
    </span>
  );
}

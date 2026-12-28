import { PASTEL_PALETTE } from "../../model/palettes.ts";
import { Button } from "../../ui/Button.tsx";
import styles from "./ColoursWindow.module.css";
import { Palette } from "./Palette.tsx";

interface RecolourProps {
  /** What is recoloured, by name, and what several of them are called. */
  names: string[];
  kind: string;
  /** Says how to choose something when nothing is chosen. */
  hint: string;
  /** The colours they have now, in the same order. */
  colours: (string | null | undefined)[];
  /** The button that takes the colour off. */
  without: string;
  withoutTitle: string;
  onChoose: (hex: string | null) => void;
}

/** Gives one colour to everything that is chosen. Choosing their colour again takes it off. */
export function Recolour(props: RecolourProps) {
  const { names, kind, hint, colours, without, withoutTitle, onChoose } = props;
  const [first, ...others] = colours;
  const shared = others.every((colour) => colour === first) ? first || null : null;
  const target = names.length === 1 ? names[0] : `${names.length} ${kind}`;
  return (
    <>
      <p className={styles.target}>{names.length === 0 ? hint : `Recolouring: ${target}`}</p>
      <Palette
        rows={PASTEL_PALETTE}
        current={shared}
        disabled={names.length === 0}
        onChoose={(hex) => onChoose(hex === shared ? null : hex)}
      />
      <Button disabled={!colours.some(Boolean)} title={withoutTitle} onClick={() => onChoose(null)}>
        {without}
      </Button>
    </>
  );
}

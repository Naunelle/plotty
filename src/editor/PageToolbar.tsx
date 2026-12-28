import { Button } from "../ui/Button.tsx";
import { TextToolbar, type TextToolbarProps } from "./TextToolbar.tsx";
import type { useSmartQuotes } from "./useSmartQuotes.ts";

interface PageToolbarProps extends TextToolbarProps {
  smartQuotes: ReturnType<typeof useSmartQuotes>;
}

/** The buttons above a scene's text. */
export function PageToolbar({ smartQuotes, children, ...toolbar }: PageToolbarProps) {
  const [isOn, setOn] = smartQuotes;
  return (
    <TextToolbar {...toolbar}>
      <Button
        aria-label="Smart quotes"
        aria-pressed={isOn}
        title={
          isOn
            ? "Smart quotes and dashes are on: curly quotes, -- becomes a dash, ... becomes an ellipsis. Click to turn off."
            : "Smart quotes and dashes are off. Click to turn on."
        }
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOn(!isOn)}
      >
        “”
      </Button>
      {children}
    </TextToolbar>
  );
}

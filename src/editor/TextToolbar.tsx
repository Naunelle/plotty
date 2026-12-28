import type { ReactNode } from "react";
import { Button } from "../ui/Button.tsx";
import { MOD_NAME } from "../ui/keys.ts";
import { TextColour } from "./TextColour.tsx";
import styles from "./TextToolbar.module.css";
import type { TextTools } from "./textTools.ts";

export interface TextToolbarProps {
  /** Null while there is no text to change. */
  tools: () => TextTools | null;
  onMoreColours: () => void;
  /** More buttons, at the end. */
  children?: ReactNode;
}

/** The buttons for formatting the selected text. */
export function TextToolbar({ tools, onMoreColours, children }: TextToolbarProps) {
  /** Runs a tool on the selection, which stays where it is. */
  const tool = (change: (tools: TextTools) => void) => ({
    onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault(),
    onClick: () => {
      const found = tools();
      if (found) change(found);
    },
  });
  return (
    <div className={styles.tools}>
      <Button title={`Bold (${MOD_NAME}+B)`} {...tool((t) => t.bold())}>
        <b>B</b>
      </Button>
      <Button title={`Italic (${MOD_NAME}+I)`} {...tool((t) => t.italic())}>
        <i>I</i>
      </Button>
      <Button title={`Underline (${MOD_NAME}+U)`} {...tool((t) => t.underline())}>
        <u>U</u>
      </Button>
      <Button
        title="Bulleted list (Tab indents, Shift+Tab outdents)"
        aria-label="Bulleted list"
        {...tool((t) => t.bulletList())}
      >
        •
      </Button>
      <Button
        title="Numbered list (Tab indents, Shift+Tab outdents)"
        aria-label="Numbered list"
        {...tool((t) => t.numberedList())}
      >
        1.
      </Button>
      <TextColour tool={tool} onMore={onMoreColours} />
      <Button title="Clear formatting on the selection" {...tool((t) => t.clearFormat())}>
        Clear
      </Button>
      {children}
    </div>
  );
}

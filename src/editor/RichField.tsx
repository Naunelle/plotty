import { useEffect, useRef, type KeyboardEvent } from "react";
import { draftToHtml, draftToText } from "../model/drafts.ts";
import { cleanNote, cleanPastedNote } from "../storage/sanitize.ts";
import { Button } from "../ui/Button.tsx";
import { MOD_NAME } from "../ui/keys.ts";
import * as commands from "./commands.ts";
import styles from "./RichField.module.css";
import { TextColour } from "./TextColour.tsx";

interface RichFieldProps {
  label: string;
  value: string;
  placeholder: string;
  /** A box that grows with its text, or lined paper that fills the space it is given. */
  kind: "box" | "tallBox" | "paper";
  onChange: (html: string) => void;
  onMoreColours: () => void;
}

const SHORTCUTS: Record<string, () => void> = {
  b: commands.bold,
  i: commands.italic,
  u: commands.underline,
};

/** A small field for formatted notes. */
export function RichField({
  label,
  value,
  placeholder,
  kind,
  onChange,
  onMoreColours,
}: RichFieldProps) {
  const field = useRef<HTMLDivElement>(null);
  /** What the field holds, so that its own changes don't come back and move the cursor. */
  const held = useRef<string | null>(null);

  useEffect(() => {
    if (!field.current || held.current === value) return;
    held.current = value;
    field.current.innerHTML = draftToHtml(value);
  }, [value]);

  const read = () => {
    if (!field.current) return;
    const html = cleanNote(field.current.innerHTML);
    if (html === held.current) return;
    held.current = html;
    onChange(html);
  };

  const onKeyDown = (e: KeyboardEvent) => {
    const hasMod = e.metaKey || e.ctrlKey;
    if (e.altKey) return;
    if (e.key === "Tab" && !hasMod && commands.isInList()) {
      e.preventDefault();
      if (e.shiftKey) commands.outdent();
      else commands.indent();
    }
    const format = SHORTCUTS[e.key.toLowerCase()];
    if (!hasMod || e.shiftKey || !format) return;
    e.preventDefault();
    format();
  };

  /** Runs a command on the selection, which stays where it is. */
  const tool = (command: () => void) => ({
    onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault(),
    onClick: () => {
      field.current?.focus();
      command();
    },
  });

  return (
    <div className={styles.field} data-kind={kind}>
      <div className={styles.tools}>
        <Button title={`Bold (${MOD_NAME}+B)`} {...tool(commands.bold)}>
          <b>B</b>
        </Button>
        <Button title={`Italic (${MOD_NAME}+I)`} {...tool(commands.italic)}>
          <i>I</i>
        </Button>
        <Button title={`Underline (${MOD_NAME}+U)`} {...tool(commands.underline)}>
          <u>U</u>
        </Button>
        <Button
          title="Bulleted list (Tab indents, Shift+Tab outdents)"
          aria-label="Bulleted list"
          {...tool(commands.bulletList)}
        >
          •
        </Button>
        <Button
          title="Numbered list (Tab indents, Shift+Tab outdents)"
          aria-label="Numbered list"
          {...tool(commands.numberedList)}
        >
          1.
        </Button>
        <TextColour tool={tool} onMore={onMoreColours} />
        <Button title="Clear formatting on the selection" {...tool(commands.clearFormat)}>
          Clear
        </Button>
      </div>
      <div className={styles.page}>
        <div
          ref={field}
          className={styles.text}
          contentEditable
          suppressContentEditableWarning
          // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- a textarea can't hold formatted text
          role="textbox"
          tabIndex={0}
          aria-multiline="true"
          aria-label={label}
          spellCheck
          {...commands.richTextProps}
          onInput={read}
          onBlur={read}
          onKeyDown={onKeyDown}
          onPaste={(e) => {
            e.preventDefault();
            const html = e.clipboardData.getData("text/html");
            if (html) commands.insertHtml(cleanPastedNote(html));
            else commands.insertText(e.clipboardData.getData("text/plain"));
          }}
        />
        {!draftToText(value).trim() && <div className={styles.placeholder}>{placeholder}</div>}
      </div>
    </div>
  );
}

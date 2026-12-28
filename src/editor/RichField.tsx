import { useEffect, useRef, type KeyboardEvent } from "react";
import { draftToHtml, draftToText } from "../model/drafts.ts";
import { cleanNote, cleanPasted } from "../storage/sanitize.ts";
import * as commands from "./commands.ts";
import styles from "./RichField.module.css";
import { TextToolbar } from "./TextToolbar.tsx";
import { toolsFor } from "./textTools.ts";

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

  return (
    <div className={styles.field} data-kind={kind}>
      <TextToolbar
        tools={() => field.current && toolsFor(field.current)}
        onMoreColours={onMoreColours}
      />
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
            if (html) commands.insertHtml(cleanPasted(html));
            else commands.insertText(e.clipboardData.getData("text/plain"));
          }}
        />
        {!draftToText(value).trim() && <div className={styles.placeholder}>{placeholder}</div>}
      </div>
    </div>
  );
}

import { Button } from "../../ui/Button.tsx";
import { usePopup } from "../../ui/usePopup.ts";
import styles from "./Notes.module.css";
import type { NoteTools } from "./useNoteTools.ts";

const KINDS: { label: string; about: string; add: (tools: NoteTools) => void }[] = [
  { label: "Note", about: "A comment on the text", add: (t) => t.addNote() },
  {
    label: "Thread note",
    about: "Comment + link to a thread on the Wheel",
    add: (t) => t.addThreadNote(),
  },
  {
    label: "Tag note",
    about: "Tag this scene, with an optional comment",
    add: (t) => t.addTag(),
  },
  {
    label: "Detect tags",
    about: "Find known tag names in this scene, then confirm",
    add: (t) => t.detectTags(),
  },
];

/** The words that are selected in the text stay selected. */
const keepsSelection = { onMouseDown: (e: { preventDefault: () => void }) => e.preventDefault() };

export function AddNoteMenu({ tools }: { tools: NoteTools }) {
  const popup = usePopup<HTMLSpanElement>();
  return (
    <span ref={popup.ref} className={styles.menuPlace} {...keepsSelection}>
      <Button
        aria-expanded={popup.isOpen}
        title="Highlight a passage first, then choose the kind of note"
        onClick={popup.toggle}
      >
        + Add note
      </Button>
      {popup.isOpen && (
        <div className={styles.menu}>
          {KINDS.map(({ label, about, add }) => (
            <button
              key={label}
              type="button"
              aria-label={label}
              onClick={() => {
                popup.close();
                add(tools);
              }}
            >
              <b>{label}</b>
              <small>{about}</small>
            </button>
          ))}
        </div>
      )}
    </span>
  );
}

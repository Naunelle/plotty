import { useState } from "react";
import { sectionsFromFiles, sectionsFromMarkdown } from "../../model/draftImport.ts";
import type { DraftSection } from "../../model/types.ts";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import styles from "./ImportManuscript.module.css";
import { MatchSections } from "./MatchSections.tsx";

/** Brings in a manuscript, such as one compiled by Scrivener, and matches its sections to scenes. */
export function ImportManuscript({ onClose }: { onClose: () => void }) {
  const [sections, setSections] = useState<DraftSection[]>([]);
  return sections.length ? (
    <MatchSections sections={sections} onClose={onClose} onBack={() => setSections([])} />
  ) : (
    <ChooseManuscript onChoose={setSections} onClose={onClose} />
  );
}

interface ChooseManuscriptProps {
  onChoose: (sections: DraftSection[]) => void;
  onClose: () => void;
}

const NONE_FOUND =
  'No scenes found. Each scene needs a heading line such as "# Scene title" followed by its text.';
const UNREADABLE = "That file could not be read. Try a .md or .txt file.";

function ChooseManuscript({ onChoose, onClose }: ChooseManuscriptProps) {
  const [pasted, setPasted] = useState("");
  const [message, setMessage] = useState("");

  const choose = (sections: DraftSection[]) => {
    if (sections.length) onChoose(sections);
    else setMessage(NONE_FOUND);
  };
  const read = async (files: File[]) => {
    if (!files.length) return;
    try {
      const texts = files.map(async (file) => ({ name: file.name, text: await file.text() }));
      choose(sectionsFromFiles(await Promise.all(texts)));
    } catch {
      setMessage(UNREADABLE);
    }
  };

  return (
    <Dialog
      title="Import from Scrivener"
      onClose={onClose}
      actions={<Button onClick={onClose}>Cancel</Button>}
    >
      <p data-wide-dialog>
        Choose one compiled Markdown or text file, with each scene under a heading line such as{" "}
        <b># Scene title</b>, or select several text files at once, one per scene, named by scene
        title. Nothing changes until you confirm on the next screen.
      </p>
      <input
        type="file"
        multiple
        aria-label="Manuscript files"
        accept=".md,.markdown,.txt,text/plain,text/markdown"
        onChange={(e) => void read([...(e.target.files ?? [])])}
      />
      <label className={styles.paste}>
        Or paste the compiled text here:
        <textarea
          value={pasted}
          placeholder={"# Scene title\nScene text..."}
          onChange={(e) => setPasted(e.target.value)}
        />
      </label>
      <div>
        <Button disabled={!pasted.trim()} onClick={() => choose(sectionsFromMarkdown(pasted))}>
          Read pasted text
        </Button>
      </div>
      {message && (
        <p role="alert" className={styles.warning}>
          {message}
        </p>
      )}
    </Dialog>
  );
}

import { useRef, useState } from "react";
import { useProject, useProjectSnapshot } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { Dialog } from "../../ui/Dialog.tsx";
import styles from "./Header.module.css";

interface FileButtonsProps {
  onImport: (name: string, md: string) => void;
  onExport: () => void;
}

export function FileButtons({ onImport, onExport }: FileButtonsProps) {
  const project = useProject();
  const { fileName } = useProjectSnapshot();
  const input = useRef<HTMLInputElement>(null);
  const [isAsking, setAsking] = useState(false);

  const read = async (file: File | undefined) => {
    if (file) onImport(file.name, await file.text());
  };
  const exportOrAsk = () => {
    const { dirty, fileName: file } = project.getSnapshot();
    if (dirty || !file) onExport();
    else setAsking(true);
  };

  return (
    <>
      <button
        type="button"
        className={styles.file}
        title="Open a saved Story Shape .md file"
        onClick={() => input.current?.click()}
      >
        <Arrow className={styles.import} path="M7 2v8M4 7l3 3 3-3" />
        Import <small>.md</small>
      </button>
      <input
        ref={input}
        type="file"
        hidden
        aria-label="Story file"
        accept=".md,text/markdown"
        onChange={(e) => {
          void read(e.target.files?.[0]);
          // The same file can then be chosen again.
          e.target.value = "";
        }}
      />
      <button
        type="button"
        className={styles.file}
        title="Save this plot as a .md file"
        onClick={exportOrAsk}
      >
        <Arrow className={styles.export} path="M7 11V3M4 6l3-3 3 3" />
        Export <small>.md</small>
      </button>
      {isAsking && (
        <Dialog
          title="No changes since your last export"
          onClose={() => setAsking(false)}
          actions={
            <>
              <Button onClick={() => setAsking(false)}>Cancel</Button>
              <Button
                onClick={() => {
                  setAsking(false);
                  onExport();
                }}
              >
                Export anyway
              </Button>
            </>
          }
        >
          <p>
            Nothing has changed since you last exported or imported, so a new file would be
            identical to {fileName}.
          </p>
        </Dialog>
      )}
    </>
  );
}

function Arrow({ className, path }: { className: string; path: string }) {
  return (
    <svg className={className} width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d={path} />
        <path d="M2 12.5h10" />
      </g>
    </svg>
  );
}

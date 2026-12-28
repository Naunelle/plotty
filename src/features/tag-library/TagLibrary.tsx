import { useState, type ComponentType } from "react";
import { Button } from "../../ui/Button.tsx";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { Segments } from "../../ui/Segments.tsx";
import { useWorkspace } from "../workspace/workspace.ts";
import { ByTag } from "./ByTag.tsx";
import { References } from "./References.tsx";
import { ScanPreview } from "./ScanPreview.tsx";
import { Suggestions } from "./Suggestions.tsx";
import styles from "./TagLibrary.module.css";
import { useTagScan, type TagScan } from "./useTagScan.ts";

export interface TabProps {
  found: TagScan;
  /** Shows a tag under By tag. */
  onOpenTag: (id: string) => void;
  onOpenScene: (id: string) => void;
}

interface Tab {
  id: string;
  label: string;
  Tags: ComponentType<TabProps>;
}

const BY_TAG: Tab = { id: "tag", label: "By tag", Tags: ByTag };

interface TagLibraryProps {
  /** Whether the preview of a scan shows from the start. */
  startsScanning?: boolean;
  onOpenScene: (id: string) => void;
}

/** Every tag in the book, where it is used, and what in the text could still be tagged. */
export function TagLibrary({ startsScanning = false, onOpenScene }: TagLibraryProps) {
  const { chosenTag } = useWorkspace();
  const found = useTagScan();
  const [tabId, setTabId] = useState(BY_TAG.id);
  const [isScanning, setScanning] = useState(startsScanning);
  const waiting = found.suggestions.length;
  const tabs: Tab[] = [
    BY_TAG,
    { id: "ref", label: "By reference", Tags: References },
    {
      id: "new",
      label: waiting ? `Unassigned (${waiting})` : "Unassigned",
      Tags: Suggestions,
    },
  ];
  const { Tags } = tabs.find((t) => t.id === tabId) ?? BY_TAG;

  return (
    <div className={styles.library}>
      <header className={styles.head}>
        <h2>Tag library</h2>
        <Segments label="Show tags" options={tabs} current={tabId} onChoose={setTabId} />
        <Button
          aria-expanded={isScanning}
          title="Find tag names in the scene text that are not tagged yet"
          onClick={() => setScanning(!isScanning)}
        >
          Scan text…
        </Button>
      </header>
      <HelpNote>
        The library holds every tag in the book. Tag names and aliases are found in the scene text
        by whole word, ignoring capitals. <b>By tag</b>: rename, set a type or colour, merge or
        delete a tag, add aliases, and see which scenes have it. A highlighted row means the name
        appears in that scene but it is not tagged yet. <b>By reference</b>: words like “the girl”
        that could mean several tags; choose Ignore, Review (decide scene by scene) or Assign (one
        tag). <b>Unassigned</b>: capitalised words that may deserve a tag. <b>Scan text…</b>{" "}
        previews what could be tagged and applies only what you tick.
      </HelpNote>
      {isScanning && <ScanPreview found={found} onClose={() => setScanning(false)} />}
      <Tags
        found={found}
        onOpenScene={onOpenScene}
        onOpenTag={(id) => {
          chosenTag.choose(id);
          setTabId(BY_TAG.id);
        }}
      />
    </div>
  );
}

import { useState } from "react";
import { RichField } from "../../editor/RichField.tsx";
import { jotterPages, type NoteLevel } from "../../model/storyNotes.ts";
import type { ChapterScope } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { useBoxDrags } from "../../ui/useBoxDrags.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./Jotter.module.css";

const LIMITS = { w: { min: 240, max: 720 }, h: { min: 180, max: 2000 } };

const LEVELS: { id: NoteLevel; label: string; howTo: string }[] = [
  { id: "scene", label: "Scene", howTo: "Click a scene first" },
  { id: "chapter", label: "Chapter", howTo: "Select a chapter tab or click a scene first" },
  { id: "part", label: "Part", howTo: "Pick a Part in the Parts row first" },
  { id: "book", label: "Book", howTo: "" },
];

/** A notepad for the scene in focus, its chapter, a part or the whole book. */
export function Jotter({ scope }: { scope: ChapterScope }) {
  const project = useProject();
  const { jotter, focus, colours } = useWorkspace();
  const { box, place } = jotter;
  const drags = useBoxDrags(jotter, LIMITS);
  const pages = jotterPages(useStory(), { scene: focus.scene, scope });

  /** A level that was chosen holds until another scene or chapter is picked. */
  const [first] = pages;
  const at = JSON.stringify([focus.scene?.id, scope]);
  const [chosen, setChosen] = useState<{ level: NoteLevel; at: string } | null>(null);
  const page = pages.find(({ level }) => chosen?.at === at && chosen.level === level) ?? first;

  return (
    <section
      className={styles.window}
      style={box.collapsed ? { ...drags.place, height: "auto" } : drags.place}
      aria-label="Jotter"
    >
      <div className={styles.shadow} aria-hidden="true">
        <div className={styles.paper} />
      </div>
      <header className={styles.bar} {...drags.move}>
        {LEVELS.map(({ id, label, howTo }) => {
          const isThere = pages.some(({ level }) => level === id);
          return (
            <button
              key={id}
              type="button"
              className={styles.tab}
              aria-pressed={page.level === id}
              disabled={!isThere}
              title={isThere ? `Write at the ${label.toLowerCase()} level` : howTo}
              onClick={() => setChosen({ level: id, at })}
            >
              {label}
            </button>
          );
        })}
        <button
          type="button"
          className={styles.first}
          aria-label={box.collapsed ? "Expand the Jotter" : "Collapse the Jotter"}
          title={box.collapsed ? "Expand" : "Collapse to a title strip"}
          onClick={() => place({ ...box, collapsed: !box.collapsed })}
        >
          {box.collapsed ? "+" : "–"}
        </button>
        <button type="button" aria-label="Close the Jotter" title="Close" onClick={jotter.toggle}>
          ×
        </button>
      </header>
      <h2 className={styles.name} {...drags.move}>
        {page.name}
      </h2>
      {!box.collapsed && (
        <>
          <RichField
            key={page.key}
            kind="paper"
            label="Jotter notes"
            value={page.value}
            placeholder="Jot something down..."
            onChange={(value) => project.update((s) => page.write(s, value))}
            onMoreColours={() => colours.show("text")}
          />
          <div className={styles.corner} title="Drag to resize" {...drags.resize}>
            ◢
          </div>
        </>
      )}
    </section>
  );
}

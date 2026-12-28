import { useState } from "react";
import { matchByTitle, matchedScenes, sectionsFromMarkdown } from "../../model/draftImport.ts";
import { keepTitle } from "../../model/story/manuscriptImport.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import styles from "./TextView.module.css";

const scenes = (n: number) => (n === 1 ? "scene" : "scenes");

/** Pasted text goes into the scenes that its headings name. */
export function ImportText({ onClose }: { onClose: () => void }) {
  const project = useProject();
  const { cards } = useStory();
  const [pasted, setPasted] = useState("");
  const sections = sectionsFromMarkdown(pasted);
  const matches = matchByTitle(sections, cards);
  const found = matchedScenes(matches).length;
  const ignored = sections.filter((_, i) => matches[i].status === "skip");
  return (
    <section className={styles.import} aria-label="Import text">
      <p>
        Paste text with each scene under a heading line (# Title) that matches a scene title.
        Matched scenes get that text as their draft; their existing draft is replaced.
      </p>
      <textarea
        aria-label="Text to import"
        placeholder={"# Scene title\nScene text..."}
        value={pasted}
        onChange={(e) => setPasted(e.target.value)}
      />
      {pasted.trim() && (
        <output className={styles.found}>
          {sections.length} {sections.length === 1 ? "section" : "sections"} found, {found} matched
          to scenes.
        </output>
      )}
      {ignored.length > 0 && (
        <p className={styles.ignored}>
          Not matched (ignored): {ignored.map(({ title }) => title).join(" · ")}
        </p>
      )}
      <div className={styles.buttons}>
        <Button
          disabled={!found}
          onClick={() => {
            project.update((s) =>
              s.manuscript.fill(sections, matches, { title: keepTitle, act: null }),
            );
            onClose();
          }}
        >
          Import {found || ""} {scenes(found)}
        </Button>
        <Button onClick={onClose}>Cancel</Button>
      </div>
    </section>
  );
}

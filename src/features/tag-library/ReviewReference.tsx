import { useState } from "react";
import { refContext } from "../../model/sceneText.ts";
import { Story } from "../../model/story.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Button } from "../../ui/Button.tsx";
import { useTagColour } from "../tags/useTagColour.ts";
import type { DecideProps } from "./Reference.tsx";
import { SceneName } from "./SceneName.tsx";
import styles from "./TagLibrary.module.css";

/** What a scene's choice says when the reference means none of the tags. */
const NEITHER = "";

/** Decides scene by scene what a reference means. */
export function ReviewReference({ reference, sceneIds, places, candidates }: DecideProps) {
  const project = useProject();
  const story = useStory();
  const colourOf = useTagColour();
  const [isOpen, setOpen] = useState(false);
  const { text } = reference;
  const { tagReferences } = new Story(story);
  const undecided = sceneIds.filter((id) => tagReferences.meaning(id, text) === null);
  const decide = (sceneId: string, tagId: string) =>
    project.update((s) => {
      const decided = s.tagReferences.resolve(sceneId, text, tagId);
      return tagId === NEITHER ? decided : decided.tagLinks.add(sceneId, tagId);
    });
  if (!sceneIds.length) return null;

  return (
    <>
      <div className={styles.row}>
        <Button aria-expanded={isOpen} onClick={() => setOpen(!isOpen)}>
          {isOpen
            ? "Hide scenes"
            : `Review ${sceneIds.length} scene${sceneIds.length === 1 ? "" : "s"}`}
        </Button>
        <small>{undecided.length} unresolved</small>
        {!candidates.length && <small>Add the tags it could mean first.</small>}
      </div>
      {isOpen && (
        <ul className={styles.review} aria-label={`Scenes with ${text}`}>
          {sceneIds.map((id) => {
            const card = story.cards.find((c) => c.id === id);
            const context = card && refContext(card, text);
            const meaning = tagReferences.meaning(id, text);
            return (
              <li key={id}>
                <header>
                  <SceneName id={id} places={places} />
                </header>
                {context && (
                  <p>
                    {context.pre}
                    <mark>{context.hit}</mark>
                    {context.post}
                  </p>
                )}
                <div className={styles.row}>
                  {candidates.map((tag) => (
                    <button
                      key={tag.id}
                      type="button"
                      className={styles.choice}
                      style={colourOf(tag)}
                      aria-pressed={meaning === tag.id}
                      onClick={() => decide(id, tag.id)}
                    >
                      {tag.name}
                    </button>
                  ))}
                  <button
                    type="button"
                    className={styles.choice}
                    aria-pressed={meaning === NEITHER}
                    onClick={() => decide(id, NEITHER)}
                  >
                    Neither
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

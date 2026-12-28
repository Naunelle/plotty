import { useState } from "react";
import { Story } from "../../model/story.ts";
import { useStory } from "../../state/useProject.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import { TagDetails } from "./TagDetails.tsx";
import type { TabProps } from "./TagLibrary.tsx";
import styles from "./TagLibrary.module.css";
import { TagList } from "./TagList.tsx";
import { TagScenes } from "./TagScenes.tsx";

/** The list of tags, and one of them with its names and scenes. */
export function ByTag({ found, onOpenScene }: TabProps) {
  const story = useStory();
  const { chosenTag } = useWorkspace();
  /** What came of the last change, until another tag is chosen. */
  const [message, setMessage] = useState("");
  const { tags } = new Story(story);
  const tag = tags.find(chosenTag.id ?? "") ?? story.tagLib?.[0];
  const show = (id: string, news = "") => {
    chosenTag.choose(id);
    setMessage(news);
  };
  return (
    <div className={styles.panes}>
      <TagList current={tag?.id ?? null} onChoose={show} />
      <section className={styles.pane} aria-label={tag ? `Tag ${tag.name}` : "Tag"}>
        {tag ? (
          <>
            <TagDetails
              key={tag.id}
              tag={tag}
              scan={found.scan}
              message={message}
              onMessage={setMessage}
              onMerged={show}
            />
            <TagScenes tag={tag} found={found} onOpenScene={onOpenScene} />
          </>
        ) : (
          <p className={styles.none}>
            No tags yet. Add one with <b>+ New tag</b>, or tag a scene from the Scenes tab or by
            selecting a name in the Text tab.
          </p>
        )}
      </section>
    </div>
  );
}

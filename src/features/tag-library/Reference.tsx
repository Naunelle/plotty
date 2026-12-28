import type { ComponentType } from "react";
import { Story } from "../../model/story.ts";
import type { TagData, TagRef } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { Segments } from "../../ui/Segments.tsx";
import { RemoveFromChip, TagChip } from "../tags/TagChip.tsx";
import { AssignReference } from "./AssignReference.tsx";
import { ReviewReference } from "./ReviewReference.tsx";
import styles from "./TagLibrary.module.css";
import type { TagScan } from "./useTagScan.ts";

interface ReferenceProps {
  reference: TagRef;
  sceneIds: string[];
  places: TagScan["places"];
}

export interface DecideProps extends ReferenceProps {
  /** The tags that the reference could mean. */
  candidates: TagData[];
}

interface Mode {
  id: string;
  label: string;
  Decide: ComponentType<DecideProps>;
}

const MODES: Mode[] = [
  { id: "ignore", label: "Ignore", Decide: () => null },
  { id: "review", label: "Review", Decide: ReviewReference },
  { id: "assign", label: "Assign", Decide: AssignReference },
];

/** One reference: the tags it could mean, and what to do with it. */
export function Reference({ reference, sceneIds, places }: ReferenceProps) {
  const project = useProject();
  const story = useStory();
  const { tags } = new Story(story);
  const { text, mode, candidateTagIds } = reference;
  const candidates = candidateTagIds.flatMap((id) => tags.find(id) ?? []);
  const free = (story.tagLib ?? []).filter((t) => !candidateTagIds.includes(t.id));
  const { Decide } = MODES.find((m) => m.id === mode) ?? MODES[0];
  const change = (patch: Partial<TagRef>) =>
    project.update((s) => s.tagReferences.set({ ...reference, ...patch }));
  const count = sceneIds.length;

  return (
    <article className={styles.reference} aria-label={text}>
      <div className={styles.row}>
        <b className={styles.word}>“{text}”</b>
        <small>{count ? `${count} scene${count === 1 ? "" : "s"}` : "not found in text"}</small>
        <small>could mean</small>
        {candidates.map((tag) => (
          <TagChip key={tag.id} tag={tag}>
            <RemoveFromChip
              label={`${text} can’t mean ${tag.name}`}
              title="Remove this candidate"
              onRemove={() =>
                change({ candidateTagIds: candidateTagIds.filter((id) => id !== tag.id) })
              }
            />
          </TagChip>
        ))}
        <select
          className={styles.select}
          aria-label={`Tag that ${text} could mean`}
          disabled={!free.length}
          value=""
          onChange={(e) => change({ candidateTagIds: [...candidateTagIds, e.target.value] })}
        >
          <option value="" disabled>
            + tag
          </option>
          {free.map(({ id, name }) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <span className={styles.atEnd}>
          <Segments
            label={`What to do with ${text}`}
            options={MODES}
            current={mode}
            onChoose={(id) => change({ mode: id })}
          />
          <button
            type="button"
            className={styles.remove}
            aria-label={`Remove reference ${text}`}
            title="Remove this reference"
            onClick={() => project.update((s) => s.tagReferences.remove(text))}
          >
            ×
          </button>
        </span>
      </div>
      <Decide reference={reference} sceneIds={sceneIds} places={places} candidates={candidates} />
    </article>
  );
}

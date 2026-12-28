/* Putting the sections of an imported manuscript into scenes. */
import { blankCard } from "../cards.ts";
import { Trait } from "../entity.ts";
import { Scene, changeScenes } from "../scene.ts";
import type { DraftSection, SectionMatch, StoryState } from "../types.ts";

interface ImportChoices {
  /** The title of a scene that receives a section. */
  title: (scene: Scene, section: DraftSection) => string;
  /** How new scenes are placed. Null leaves them unplaced. */
  act: number | null;
}

export const keepTitle: ImportChoices["title"] = (scene) => scene.data.title;
export const sectionTitle: ImportChoices["title"] = (_scene, section) => section.title;

export class ManuscriptImport<Self> extends Trait<Pick<StoryState, "cards" | "chapters">, Self> {
  /** Fills matched scenes, and adds the rest as new scenes in the last chapter. */
  fill(sections: DraftSection[], matches: SectionMatch[], { title, act }: ImportChoices): Self {
    const byTarget = new Map<string, DraftSection>();
    const added: DraftSection[] = [];
    sections.forEach((section, i) => {
      const target = matches[i]?.target ?? "skip";
      if (target === "new") added.push(section);
      else if (target !== "skip") byTarget.set(target, section);
    });
    const chapterId = this.data.chapters.at(-1)?.id || null;
    return this.host.with({
      cards: [
        ...changeScenes(this.data.cards, (scene) => {
          const section = byTarget.get(scene.data.id);
          return section
            ? scene.draft.write(section.html).title.rename(title(scene, section))
            : scene;
        }),
        ...added.map(
          (section) =>
            new Scene(blankCard({ title: section.title, act, chapterId })).draft.write(section.html)
              .data,
        ),
      ],
    });
  }
}

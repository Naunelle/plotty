import { freshDefaultCards, freshDefaultChapters } from "./cards.ts";
import {
  QUARTER_BORDERS,
  QUARTER_COLORS,
  TAG_COLOURS,
  THREAD_COLORS,
  UNASSIGNED_BORDER,
  UNASSIGNED_COLOR,
} from "./colours.ts";
import { Entity } from "./entity.ts";
import { INTENSITY, toIntensity } from "./intensity.ts";
import { BookOutline } from "./story/bookOutline.ts";
import { ChapterList } from "./story/chapterList.ts";
import { IdeaBoard } from "./story/ideaBoard.ts";
import { Intensities } from "./story/intensities.ts";
import { ManuscriptImport } from "./story/manuscriptImport.ts";
import { PartList } from "./story/partList.ts";
import { SceneColours } from "./story/sceneColours.ts";
import { SceneList } from "./story/sceneList.ts";
import { SceneMoves } from "./story/sceneMoves.ts";
import { SceneOrder } from "./story/sceneOrder.ts";
import { StarterScenes } from "./story/starterScenes.ts";
import { TagLibrary } from "./story/tagLibrary.ts";
import { TagLinks } from "./story/tagLinks.ts";
import { TagReferences } from "./story/tagReferences.ts";
import { TagReplacement } from "./story/tagReplacement.ts";
import { TagSearch } from "./story/tagSearch.ts";
import { ThreadBook } from "./story/threadBook.ts";
import { WordBudget } from "./story/wordBudget.ts";
import { CIRCLE_STAGES } from "./structure.ts";
import { TAG_REF_MODES } from "./tag.ts";
import { THREAD_ROLES } from "./thread.ts";
import type { Card, StoryState } from "./types.ts";

export class Story extends Entity<StoryState> {
  readonly order = new SceneOrder<Story>(this);
  readonly moves = new SceneMoves<Story>(this, { order: this.order });
  readonly scenes = new SceneList<Story>(this);
  readonly colours = new SceneColours<Story>(this, {
    order: this.order,
    quarters: QUARTER_COLORS.map((fill, i) => ({ fill, edge: QUARTER_BORDERS[i] })),
    unplaced: { fill: UNASSIGNED_COLOR, edge: UNASSIGNED_BORDER },
    ownEdge: 0.3,
  });
  readonly chapters = new ChapterList<Story>(this, { firstScenes: freshDefaultCards });
  readonly parts = new PartList<Story>(this);
  readonly outline = new BookOutline<Story>(this, { partName: (n) => `Part ${n}` });
  readonly starters = new StarterScenes<Story>(this);
  readonly tags = new TagLibrary<Story>(this, { colours: TAG_COLOURS });
  readonly tagLinks = new TagLinks<Story>(this);
  readonly tagReferences = new TagReferences<Story>(this, { modes: TAG_REF_MODES });
  readonly tagSearch = new TagSearch<Story>(this);
  readonly tagReplacement = new TagReplacement<Story>(this, { search: this.tagSearch });
  readonly threads = new ThreadBook<Story>(this, {
    order: this.order,
    colours: THREAD_COLORS,
    roles: THREAD_ROLES,
  });
  readonly intensities = new Intensities<Story>(this, { ...INTENSITY, nearest: toIntensity });
  readonly words = new WordBudget<Story>(this);
  readonly ideas = new IdeaBoard<Story>(this);
  readonly manuscript = new ManuscriptImport<Story>(this);
}

/** A new story with one chapter. The caller chooses the scenes it starts with. */
export function newStory(firstScenes: (chapterId: string) => Card[]): StoryState {
  const chapters = freshDefaultChapters();
  return {
    title: "",
    chapters,
    cards: firstScenes(chapters[0].id),
    characters: [],
    themes: [],
    threads: [],
    tagTypes: [],
    tagLib: [],
    tagRefs: [],
    tagRes: [],
    threadNotes: {},
    threadColors: {},
    threadLanes: {},
    circleStages: CIRCLE_STAGES,
    circleStagesHidden: false,
    parts: [],
    partNotes: {},
  };
}

import { TAG_COLOURS, THREAD_COLORS } from "./colours.ts";
import { Entity } from "./entity.ts";
import { ManuscriptImport } from "./story/manuscriptImport.ts";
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
import { TAG_REF_MODES } from "./tag.ts";
import type { StoryState } from "./types.ts";

export class Story extends Entity<StoryState> {
  readonly order = new SceneOrder<Story>(this);
  readonly moves = new SceneMoves<Story>(this, { order: this.order });
  readonly starters = new StarterScenes<Story>(this);
  readonly tags = new TagLibrary<Story>(this, { colours: TAG_COLOURS });
  readonly tagLinks = new TagLinks<Story>(this);
  readonly tagReferences = new TagReferences<Story>(this, { modes: TAG_REF_MODES });
  readonly tagSearch = new TagSearch<Story>(this);
  readonly tagReplacement = new TagReplacement<Story>(this, { search: this.tagSearch });
  readonly threads = new ThreadBook<Story>(this, {
    order: this.order,
    colours: THREAD_COLORS,
    roles: { first: "setup", middle: "step", last: "payoff" },
  });
  readonly words = new WordBudget<Story>(this);
  readonly manuscript = new ManuscriptImport<Story>(this);
}

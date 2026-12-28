import type { StoryState, TagData } from "../model/types.ts";
import { card, emptyStory } from "./stories.ts";

/** A small story with three tags, for the tests of everything that works with tags. */
export const tag = (id: string, name: string, ...aliases: string[]): TagData => ({
  id,
  name,
  type: "",
  colour: "",
  aliases,
  extra: [],
});
export const link = (tagId: string, over = {}) => ({
  id: "l-" + tagId,
  type: "TagLink",
  tagId,
  ...over,
});

export const tagStory: StoryState = {
  ...emptyStory,
  tagLib: [tag("zoe", "Zoë", "Z"), tag("tom", "Tom", "Old Tom"), tag("sea", "Sea")],
  tagRefs: [{ text: "the captain", mode: "assign", candidateTagIds: ["tom"] }],
  tagRes: [{ sceneId: "1", ref: "the captain", tagId: "tom" }],
  cards: [
    card({ id: "1", tags: [link("zoe"), link("tom")], draft: "Zoë met Tom. Tom waved." }),
    card({ id: "2", tags: [link("tom"), { id: "m", type: "Mood" }], text: "Sea" }),
    card({ id: "3" }),
  ],
};

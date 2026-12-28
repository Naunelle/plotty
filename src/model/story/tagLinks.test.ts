import { expect, test } from "vite-plus/test";
import { anyText } from "../../testing/matchers.ts";
import { tagStory as story } from "../../testing/tagStory.ts";
import { Story } from "../story.ts";
import type { StoryState } from "../types.ts";

const links = (s: StoryState, i: number) => s.cards[i].tags.map((t) => t.tagId ?? t.type);

test("add adds a link once, and only for a known tag", () => {
  const s = new Story(story).tagLinks.add("3", "sea", { anchor: "waves" }).data;
  expect(s.cards[2].tags).toEqual([
    { id: anyText, type: "TagLink", tagId: "sea", anchor: "waves" },
  ]);
  expect(new Story(story).tagLinks.add("1", "zoe").data.cards[0]).toBe(story.cards[0]);
  expect(new Story(story).tagLinks.add("1", "?").data).toBe(story);
});

test("remove removes one link from one scene", () => {
  const s = new Story(story).tagLinks.remove("1", "l-tom").data;
  expect(links(s, 0)).toEqual(["zoe"]);
  expect(links(s, 1)).toEqual(["tom", "Mood"]);
});

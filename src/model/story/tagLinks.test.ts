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

test("a link gets a comment and the name it stands for", () => {
  const start = new Story(story);
  expect(start.tagLinks.comment("1", "l-tom", "Why?").data.cards[0].tags[1].comment).toBe("Why?");
  const named = start.tagLinks.anchor("1", "l-tom", " Old Tom ");
  expect(named.data.cards[0].tags[1].anchor).toBe("Old Tom");
  expect(named.tagLinks.anchor("1", "l-tom", " ").data.cards[0].tags[1]).not.toHaveProperty(
    "anchor",
  );
  expect(start.tagLinks.comment("1", "?", "x")).toBe(start);
});

test("addFound tags each scene on the name it uses, and leaves the others alone", () => {
  const s = new Story(story).tagLinks.addFound([
    { tagId: "sea", sceneId: "1", form: "Sea", count: 1 },
    { tagId: "zoe", sceneId: "1", form: "Z", count: 1 },
    { tagId: "sea", sceneId: "2", form: "sea", count: 2 },
  ]).data;
  expect(links(s, 0)).toEqual(["zoe", "tom", "sea"]);
  expect(s.cards[0].tags[2].anchor).toBe("Sea");
  expect(s.cards[1].tags[2]).toEqual({ id: anyText, type: "TagLink", tagId: "sea", anchor: "sea" });
  expect(s.cards[2]).toBe(story.cards[2]);
});

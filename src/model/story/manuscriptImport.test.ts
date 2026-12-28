import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import { Story } from "../story.ts";
import type { DraftSection, SectionMatch } from "../types.ts";
import { keepTitle, sectionTitle } from "./manuscriptImport.ts";

const sections: DraftSection[] = [
  { title: "Into one", html: "<p>first text</p>", words: 2 },
  { title: "Fresh", html: "<p>second</p>", words: 1 },
  { title: "Skipped", html: "<p>third</p>", words: 1 },
];
const assign: SectionMatch[] = [
  { target: "1", status: "matched" },
  { target: "new", status: "new" },
  { target: "skip", status: "skip" },
];
const story = new Story({
  ...emptyStory,
  chapters: [
    { id: "ch1", title: "" },
    { id: "ch2", title: "" },
  ],
  cards: [card({ id: "1", title: "One" }), card({ id: "2", title: "Two" })],
});

test("fill writes into matched scenes and adds new ones to the last chapter", () => {
  const { cards } = story.manuscript.fill(sections, assign, { title: keepTitle, act: null }).data;
  expect(cards).toHaveLength(3);
  expect(cards[0]).toMatchObject({ title: "One", draft: "<p>first text</p>", words: 2 });
  expect(cards[1]).toBe(story.data.cards[1]);
  expect(cards[2]).toMatchObject({ title: "Fresh", chapterId: "ch2", act: null, words: 1 });
});

test("fill can take over the sections' titles and place new scenes", () => {
  const { cards } = story.manuscript.fill(sections, assign, { title: sectionTitle, act: 1 }).data;
  expect(cards[0].title).toBe("Into one");
  expect(cards[2].act).toBe(1);
});

test("fill skips sections without a match, and copes with a story without chapters", () => {
  const { cards } = story
    .with({ chapters: [] })
    .manuscript.fill(sections, assign.slice(0, 2), { title: keepTitle, act: null }).data;
  expect(cards).toHaveLength(3);
  expect(cards[2].chapterId).toBeNull();
});

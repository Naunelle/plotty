import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../testing/stories.ts";
import { TAG_COLOURS } from "./colours.ts";
import { Story } from "./story.ts";

test("a story's traits work together, and none of them changes the original", () => {
  const start = new Story({ ...emptyStory, threads: ["Tide"], cards: [card({ id: "1", act: 1 })] });
  const { story, tag } = start.tags.add({ name: "Zoë" });
  const next = story.tagLinks
    .add("1", tag?.id ?? "")
    .threads.linkByNote("1", "Tide")
    .threads.rename("Tide", "Sea");
  expect(next).toBeInstanceOf(Story);
  expect(next.data.cards[0].tags).toMatchObject([
    { type: "TagLink", tagId: tag?.id },
    { type: "Thread", note: "Sea", role: "setup" },
  ]);
  expect(start.data).toEqual({
    ...emptyStory,
    threads: ["Tide"],
    cards: [card({ id: "1", act: 1 })],
  });
});

test("its traits are configured with the app's own colours and rules", () => {
  const story = new Story(emptyStory);
  expect(story.tags.add({ name: "A" }).tag?.colour).toBe(TAG_COLOURS[0]);
  expect(story.tagReferences.set({ text: "he" }).data.tagRefs?.[0].mode).toBe("ignore");
});

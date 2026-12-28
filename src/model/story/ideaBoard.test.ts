import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../../testing/stories.ts";
import { INK_LIMIT, blankIdea } from "../idea.ts";
import { Story } from "../story.ts";
import type { IdeaData } from "../types.ts";

const idea = (id: string, over: Partial<IdeaData> = {}) => blankIdea({ id, text: id, ...over });

const story = new Story({
  ...emptyStory,
  chapters: [
    { id: "ch1", title: "One" },
    { id: "ch2", title: "Two" },
  ],
  cards: [
    card({ id: "s1", chapterId: "ch2", title: "Storm", text: "Rain" }),
    card({ id: "s2", chapterId: "ch1", title: "" }),
  ],
  ideas: [
    idea("fog", { type: "Place", x: 5, y: 6, colour: "#aabbcc", ink: "p0:u:1.1" }),
    idea("gone", { status: "parked" }),
    idea("key", { type: "Object", x: 50, ink: "p1:u:2.2" }),
    idea("old", { status: "used", note: "Merged" }),
    idea("mist"),
  ],
});
const without = new Story({ ...emptyStory, ideas: undefined });
const list = (s: Story) => (s.data.ideas ?? []).map((i) => `${i.id} ${i.status}`).join(", ");
const find = (s: Story, id: string) => s.data.ideas?.find((i) => i.id === id);

test("all gives the ideas of one status, and onBoard the chosen ones that are there", () => {
  expect(story.ideas.all("board").map((i) => i.id)).toEqual(["fog", "key", "mist"]);
  expect(story.ideas.onBoard(["mist", "gone", "?", "fog"]).map((i) => i.id)).toEqual([
    "mist",
    "fog",
  ]);
  expect(without.ideas.all("board")).toEqual([]);
});

test("add puts an idea at the end", () => {
  expect(list(without.ideas.add(idea("new")))).toBe("new board");
  expect(story.ideas.add(idea("new")).data.ideas).toHaveLength(6);
});

test("change changes only the chosen ideas", () => {
  const next = story.ideas.change(["fog"], (i) => i.with({ type: "Theme" }));
  expect(find(next, "fog")?.type).toBe("Theme");
  expect(find(next, "key")).toBe(find(story, "key"));
  expect(story.ideas.change(["?"], (i) => i.with({ type: "Theme" }))).toBe(story);
  expect(without.ideas.change(["fog"], (i) => i)).toBe(without);
});

test("move sets ideas aside and brings them back", () => {
  const next = story.ideas.move(["fog"], "parked").ideas.move(["gone", "old"], "board");
  expect(list(next)).toBe("fog parked, gone board, key board, old board, mist board");
});

test("delete removes ideas", () => {
  expect(list(story.ideas.delete(["fog", "old"]))).toBe("gone parked, key board, mist board");
  expect(story.ideas.delete(["?"])).toBe(story);
  expect(without.ideas.delete(["?"])).toBe(without);
});

test("place moves each idea to its own place", () => {
  const next = story.ideas.place(new Map([["key", { x: 1, y: 2 }]]));
  expect(find(next, "key")).toEqual({ ...find(story, "key"), x: 1, y: 2 });
  expect(find(next, "fog")).toBe(find(story, "fog"));
});

test("arrange puts the board in this order, before the other ideas", () => {
  expect(list(story.ideas.arrange(["mist", "fog", "key"]))).toBe(
    "mist board, fog board, key board, gone parked, old used",
  );
  const arranged = story.ideas.arrange(["fog", "key", "mist"]);
  expect(arranged.ideas.arrange(["fog", "key", "mist"])).toBe(arranged);
});

test("merge makes one idea with all the words and sketches, like the first that was chosen", () => {
  const next = story.ideas.merge(["key", "fog"], "new");
  expect(find(next, "new")).toEqual(
    idea("new", { type: "Object", x: 50, text: "key\nfog", ink: "p1:u:2.2/p0:u:1.1" }),
  );
  expect(list(next)).toBe("fog used, gone parked, new board, key used, old used, mist board");
  expect(find(next, "fog")?.note).toBe("Merged");
});

test("merge keeps only the first sketch when they are too large together", () => {
  const ink = "x".repeat(INK_LIMIT);
  const full = story.ideas.change(["key"], (i) => i.with({ ink }));
  expect(find(full.ideas.merge(["fog", "key"], "new"), "new")?.ink).toBe("p0:u:1.1");
});

test("merge needs two ideas on the board", () => {
  expect(story.ideas.merge(["fog", "gone"], "new")).toBe(story);
});

test("toScene makes an unplaced scene in the last chapter", () => {
  const next = story.ideas.toScene("fog");
  const { id, ...made } = next.data.cards[2];
  expect(id).not.toBe("");
  expect(made).toMatchObject({ title: "fog", text: "", act: null, chapterId: "ch2" });
  expect(find(next, "fog")).toMatchObject({ status: "used", note: "New scene: fog" });
  expect(story.ideas.toScene("gone")).toBe(story);
});

test("toScene keeps all the words when they aren't one short line", () => {
  const long = story.ideas.change(["fog"], (i) => i.with({ text: "Fog\nat night" }));
  expect(long.ideas.toScene("fog").data.cards[2]).toMatchObject({
    title: "Fog",
    text: "Fog\nat night",
  });
});

test("toScene works in a story without chapters", () => {
  const next = story.with({ chapters: [] }).ideas.toScene("fog");
  expect(next.data.cards[2].chapterId).toBeNull();
});

test("addToScene adds the words to the end of the summary", () => {
  const next = story.ideas.addToScene("fog", "s1").ideas.addToScene("key", "s2");
  expect(next.data.cards.map((c) => c.text)).toEqual(["Rain\nfog", "key"]);
  expect(find(next, "fog")).toMatchObject({ status: "used", note: "Added to Storm" });
  expect(find(next, "key")?.note).toBe("Added to scene");
  expect(story.ideas.addToScene("fog", "?")).toBe(story);
  expect(story.ideas.addToScene("gone", "s1")).toBe(story);
});

test("a summary keeps its formatting, and an idea that looks like HTML keeps its signs", () => {
  const formatted = story.scenes
    .change(["s1"], (scene) => scene.with({ text: "<p><b>Rain</b></p>" }))
    .ideas.change(["fog"], (i) => i.with({ text: "1 < 2 & <b>" }));
  expect(formatted.ideas.addToScene("fog", "s1").data.cards[0].text).toBe(
    "<p><b>Rain</b></p><p>1 &lt; 2 &amp; &lt;b&gt;</p>",
  );
  const made = formatted.ideas.change(["fog"], (i) => i.with({ text: "<b>\nor <i>" }));
  expect(made.ideas.toScene("fog").data.cards[2].text).toBe("<p>&lt;b&gt;<br>or &lt;i&gt;</p>");
});

import { describe, expect, test } from "vite-plus/test";
import { anyText } from "../testing/matchers.ts";
import { card, emptyStory } from "../testing/stories.ts";
import { THREAD_COLORS, hashColorIndex } from "./colours.ts";
import {
  settleThreadRoles,
  threadAddRole,
  threadDelete,
  threadLinkScene,
  threadMapKey,
  threadNewCard,
  threadRename,
  threadUnlinkScene,
} from "./threads.ts";
import type { Card, CardTag, StoryState } from "./types.ts";

const thread = (note: string, role = "step", over: Partial<CardTag> = {}): CardTag => ({
  id: "x",
  type: "Thread",
  role,
  note,
  ...over,
});
const scene = (id: string, over: Partial<Card> = {}) => card({ id, act: 1, ...over });
const roles = (s: StoryState, name: string) =>
  s.cards.map((c) => c.tags.find((t) => t.note === name)?.role ?? null);

const story: StoryState = {
  ...emptyStory,
  chapters: [{ id: "ch1", title: "" }],
  threads: ["Tide", "Letter"],
  threadNotes: { Tide: "note" },
  threadColors: { Tide: "#111111" },
  threadLanes: { Tide: 2 },
  threadResolved: { Tide: true },
  cards: [
    scene("1", {
      tags: [thread("Tide", "setup"), thread("Letter"), { id: "m", type: "Mood", note: "Tide" }],
      critique: [
        { id: "n", text: "", thread: "Tide", quote: "" },
        { id: "o", text: "", thread: "Letter", quote: "" },
      ],
    }),
    scene("2"),
  ],
};

test("threadMapKey renames a key and copies the rest", () => {
  const start = { a: 1, b: 2 };
  expect(threadMapKey(start, "a", "c")).toEqual({ b: 2, c: 1 });
  expect(threadMapKey(start, "?", "c")).toEqual(start);
  expect(threadMapKey(undefined, "a", "b")).toEqual({});
  expect(start).toEqual({ a: 1, b: 2 });
});

describe("threadRename", () => {
  test("renames it everywhere, and leaves other tags alone", () => {
    const s = threadRename(story, "Tide", " Sea ");
    expect(s).toMatchObject({
      threads: ["Sea", "Letter"],
      threadNotes: { Sea: "note" },
      threadColors: { Sea: "#111111" },
      threadLanes: { Sea: 2 },
      threadResolved: { Sea: true },
    });
    expect(s.cards[0].tags.map((t) => t.note)).toEqual(["Sea", "Letter", "Tide"]);
    expect(s.cards[0].critique?.map((n) => n.thread)).toEqual(["Sea", "Letter"]);
  });

  test("keeps the automatic colour the old name had", () => {
    const s = threadRename(story, "Letter", "Post");
    expect(s.threadColors?.Post).toBe(
      THREAD_COLORS[hashColorIndex("Letter") % THREAD_COLORS.length],
    );
  });

  test("refuses an empty, unchanged or used name", () => {
    for (const name of ["", "  ", "Tide", "Letter"]) {
      expect(threadRename(story, "Tide", name)).toBe(story);
    }
  });
});

test("threadAddRole links one scene", () => {
  const s = threadAddRole(story, "Letter", "2", "payoff");
  expect(s.cards[1].tags).toEqual([
    { id: anyText, type: "Thread", role: "payoff", note: "Letter" },
  ]);
  expect(s.cards[0]).toBe(story.cards[0]);
});

test("threadNewCard adds an unplaced scene that is linked to the thread", () => {
  const s = threadNewCard(story, "Tide", "Low water", "step", "ch1");
  expect(s.cards).toHaveLength(3);
  expect(s.cards[2]).toMatchObject({
    title: "Low water",
    act: null,
    chapterId: "ch1",
    tags: [{ type: "Thread", role: "step", note: "Tide" }],
  });
});

test("threadDelete removes the thread but keeps the notes that mentioned it", () => {
  const s = threadDelete(story, "Tide");
  expect(s).toMatchObject({
    threads: ["Letter"],
    threadNotes: {},
    threadColors: {},
    threadLanes: {},
    threadResolved: {},
  });
  expect(s.cards[0].tags).toEqual([thread("Letter"), { id: "m", type: "Mood", note: "Tide" }]);
  expect(s.cards[0].critique?.map((n) => n.thread)).toEqual(["", "Letter"]);
});

describe("settleThreadRoles", () => {
  test("gives first, middle and last scenes their roles in story order", () => {
    const s = settleThreadRoles({
      ...story,
      cards: [
        scene("late", { act: null, tags: [thread("Tide", "auto")] }),
        scene("a", { tags: [thread("Tide", "auto")] }),
        scene("b", { tags: [thread("Tide", "payoff"), thread("Letter", "payoff")] }),
        scene("c"),
      ],
    });
    expect(roles(s, "Tide")).toEqual(["payoff", "setup", "step", null]);
    expect(roles(s, "Letter")).toEqual([null, null, "payoff", null]);
  });

  test("does nothing when no role is waiting", () => {
    expect(settleThreadRoles(story)).toBe(story);
  });

  test("a thread tag without a name is settled too", () => {
    const s = settleThreadRoles({
      ...story,
      cards: [scene("1", { tags: [{ id: "x", type: "Thread", role: "auto" }] })],
    });
    expect(s.cards[0].tags[0].role).toBe("setup");
  });
});

describe("linking a thread through a note", () => {
  const start = {
    ...story,
    cards: [scene("1", { tags: [thread("Tide")] }), scene("2"), scene("3")],
  };

  test("threadLinkScene links the scene and sets every role by order", () => {
    const s = threadLinkScene(threadLinkScene(start, "3", "Tide"), "2", "Tide");
    expect(roles(s, "Tide")).toEqual(["setup", "step", "payoff"]);
    expect(s.cards[2].tags[0].viaNote).toBe(true);
  });

  test("threadLinkScene doesn't link twice, and ignores unknown scenes and empty names", () => {
    expect(threadLinkScene(start, "1", "Tide").cards[0].tags).toHaveLength(1);
    expect(threadLinkScene(start, "?", "Tide")).toBe(start);
    expect(threadLinkScene(start, "1", "")).toBe(start);
  });

  test("threadUnlinkScene removes such a link and leaves the other roles to be settled", () => {
    const s = threadUnlinkScene(threadLinkScene(start, "2", "Tide"), "2", "Tide");
    expect(roles(s, "Tide")).toEqual(["auto", null, null]);
    expect(s.cards[2]).toBe(start.cards[2]);
  });

  test("threadUnlinkScene keeps links made by hand and links a note still uses", () => {
    expect(threadUnlinkScene(start, "1", "Tide")).toBe(start);
    expect(threadUnlinkScene(start, "?", "Tide")).toBe(start);
    expect(threadUnlinkScene(start, "1", "")).toBe(start);
    const used = threadLinkScene(start, "2", "Tide");
    used.cards[1].critique = [{ id: "n", text: "", thread: "Tide", quote: "" }];
    expect(threadUnlinkScene(used, "2", "Tide")).toBe(used);
  });
});

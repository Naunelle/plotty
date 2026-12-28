import { describe, expect, test } from "vite-plus/test";
import { anyText } from "../../testing/matchers.ts";
import { card, emptyStory } from "../../testing/stories.ts";
import { THREAD_COLORS, hashColorIndex } from "../colours.ts";
import { Story } from "../story.ts";
import type { Card, CardTag, StoryState } from "../types.ts";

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

describe("rename", () => {
  test("renames it everywhere, and leaves other tags alone", () => {
    const s = new Story(story).threads.rename("Tide", " Sea ").data;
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
    const s = new Story(story).threads.rename("Letter", "Post").data;
    expect(s.threadColors?.Post).toBe(
      THREAD_COLORS[hashColorIndex("Letter") % THREAD_COLORS.length],
    );
  });

  test("refuses an empty, unchanged or used name", () => {
    for (const name of ["", "  ", "Tide", "Letter"]) {
      expect(new Story(story).threads.rename("Tide", name).data).toBe(story);
    }
  });
});

describe("renameOrMerge", () => {
  test("renames when the name is free, and refuses an empty one", () => {
    const { threads } = new Story(story);
    expect(threads.renameOrMerge("Tide", "Sea").data).toEqual(threads.rename("Tide", "Sea").data);
    expect(threads.renameOrMerge("Tide", " ").data).toBe(story);
    expect(threads.renameOrMerge("Tide", "Tide").data).toBe(story);
  });

  test("makes two threads one, which keeps what it had", () => {
    const both = { ...story, threadNotes: { Tide: "note", Letter: "own" } };
    const { threads } = new Story(both);
    const s = threads.renameOrMerge("Tide", "Letter").data;
    expect(s).toMatchObject({ threads: ["Letter"], threadNotes: { Letter: "own" } });
    expect(s.threadLanes).toEqual({ Letter: 2 });
    expect(s.threadColors).toEqual({ Letter: threads.colourOf("Letter") });
    expect(s.cards[0].tags.filter((t) => t.type === "Thread")).toEqual([thread("Letter", "auto")]);
    expect(s.cards[0].critique?.map((n) => n.thread)).toEqual(["Letter", "Letter"]);
  });

  test("moves the links of scenes that only the first thread had", () => {
    const { data } = new Story({
      ...story,
      cards: [scene("1", { tags: [thread("Tide", "setup")] })],
    }).threads.renameOrMerge("Tide", "Letter");
    expect(data.cards[0].tags).toEqual([thread("Letter", "auto")]);
  });
});

const settle = (s: StoryState) => new Story(s).threads.settle().data;

test("addScene links one scene", () => {
  const s = new Story(story).threads.addScene("Letter", "2", "payoff").data;
  expect(s.cards[1].tags).toEqual([
    { id: anyText, type: "Thread", role: "payoff", note: "Letter" },
  ]);
  expect(s.cards[0]).toBe(story.cards[0]);
});

test("addNewScene adds an unplaced scene that is linked to the thread", () => {
  const s = new Story(story).threads.addNewScene("Tide", "Low water", "ch1", "step").data;
  expect(s.cards).toHaveLength(3);
  expect(s.cards[2]).toMatchObject({
    title: "Low water",
    act: null,
    chapterId: "ch1",
    tags: [{ type: "Thread", role: "step", note: "Tide" }],
  });
});

test("delete removes the thread but keeps the notes that mentioned it", () => {
  const s = new Story(story).threads.delete("Tide").data;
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

describe("settle", () => {
  test("gives first, middle and last scenes their roles in story order", () => {
    const s = settle({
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
    expect(settle(story)).toBe(story);
  });

  test("a thread tag without a name is settled too", () => {
    const s = settle({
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

  test("linkByNote links the scene and sets every role by order", () => {
    const s = new Story(start).threads.linkByNote("3", "Tide").threads.linkByNote("2", "Tide").data;
    expect(roles(s, "Tide")).toEqual(["setup", "step", "payoff"]);
    expect(s.cards[2].tags[0].viaNote).toBe(true);
  });

  test("linkByNote doesn't link twice, and ignores unknown scenes and empty names", () => {
    expect(new Story(start).threads.linkByNote("1", "Tide").data.cards[0].tags).toHaveLength(1);
    expect(new Story(start).threads.linkByNote("?", "Tide").data).toBe(start);
    expect(new Story(start).threads.linkByNote("1", "").data).toBe(start);
  });

  test("unlinkByNote removes such a link and leaves the other roles to be settled", () => {
    const s = new Story(start).threads
      .linkByNote("2", "Tide")
      .threads.unlinkByNote("2", "Tide").data;
    expect(roles(s, "Tide")).toEqual(["auto", null, null]);
    expect(s.cards[2]).toBe(start.cards[2]);
  });

  test("unlinkByNote keeps links made by hand and links a note still uses", () => {
    expect(new Story(start).threads.unlinkByNote("1", "Tide").data).toBe(start);
    expect(new Story(start).threads.unlinkByNote("?", "Tide").data).toBe(start);
    expect(new Story(start).threads.unlinkByNote("1", "").data).toBe(start);
    const used: StoryState = new Story(start).threads.linkByNote("2", "Tide").data;
    used.cards[1].critique = [{ id: "n", text: "", thread: "Tide", quote: "" }];
    expect(new Story(used).threads.unlinkByNote("2", "Tide").data).toBe(used);
  });
});

describe("link and unlink", () => {
  test("link adds a new thread to the story, and its role is worked out later", () => {
    const next = new Story(story).threads.link("2", "  Storm ");
    expect(next.data.threads).toEqual(["Tide", "Letter", "Storm"]);
    expect(next.data.cards[1].tags).toEqual([
      { id: anyText, type: "Thread", role: "auto", note: "Storm" },
    ]);
    expect(next.threads.settle().data.cards[1].tags[0].role).toBe("setup");
  });

  test("link uses a thread that exists, and ignores an empty name", () => {
    const start = new Story(story);
    expect(start.threads.link("2", "Tide").data.threads).toBe(story.threads);
    expect(start.threads.link("2", "  ")).toBe(start);
  });

  test("link doesn't add a scene to the same thread twice", () => {
    const start = new Story({
      ...story,
      threads: ["Tide"],
      cards: [scene("1", { tags: [thread("Tide", "setup")] })],
    });
    expect(start.threads.link("1", " Tide ")).toBe(start);
  });

  test("unlink removes one link, and only links to threads", () => {
    const tags = [
      thread("Tide", "setup", { id: "a" }),
      thread("Tide", "step", { id: "b" }),
      thread("Letter", "step", { id: "c" }),
      { id: "m", type: "Mood" },
    ];
    const start = new Story({ ...story, cards: [scene("1", { tags })] });
    expect(start.threads.unlink("1", "a").data.cards[0].tags).toEqual([
      { ...tags[1], role: "auto" },
      tags[2],
      tags[3],
    ]);
    expect(start.threads.unlink("1", "m")).toBe(start);
    expect(start.threads.unlink("?", "a")).toBe(start);
    expect(start.threads.unlink("1", "?")).toBe(start);
  });
});

test("unlink settles the roles of the scenes that are left", () => {
  const linked = (id: string, role: string) =>
    scene(id, { chapterId: "one", act: 1, tags: [thread("Tide", role, { id: `t${id}` })] });
  const start = new Story({
    ...story,
    chapters: [{ id: "one", title: "One" }],
    cards: [linked("1", "setup"), linked("2", "step"), linked("3", "payoff")],
  });
  const left = start.threads.unlink("1", "t1").threads.settle();
  expect(roles(left.data, "Tide")).toEqual([null, "setup", "payoff"]);
  const last = left.threads.unlink("2", "t2").threads.settle();
  expect(roles(last.data, "Tide")).toEqual([null, null, "setup"]);
});

describe("passage notes and their threads", () => {
  const passage = '<p><mark data-n="p">Waves</mark> rose</p>';
  const start = new Story({
    ...story,
    cards: [
      scene("1", { tags: [thread("Tide", "setup")] }),
      scene("2", { draft: passage, critique: [{ id: "p", text: "", thread: "", quote: "Waves" }] }),
    ],
  });
  const names = (s: Story) => s.data.cards[1].tags.map((t) => t.note);

  test("moving a note links the scene to its new thread, and drops the link it no longer needs", () => {
    const linked = start.threads.moveNote("2", "p", "Tide");
    expect(linked.data.cards[1].critique?.[0].thread).toBe("Tide");
    expect(roles(linked.data, "Tide")).toEqual(["setup", "payoff"]);
    const moved = linked.threads.moveNote("2", "p", "Letter");
    expect(names(moved)).toEqual(["Letter"]);
    expect(names(moved.threads.moveNote("2", "p", ""))).toEqual([]);
    expect(names(linked.threads.moveNote("2", "p", "Tide"))).toEqual(["Tide"]);
  });

  test("deleting a note takes its highlight and its link, but not a link made by hand", () => {
    const linked = start.threads.moveNote("2", "p", "Tide");
    const gone = linked.threads.deleteNote("2", "p");
    expect(gone.data.cards[1]).toMatchObject({
      draft: "<p>Waves rose</p>",
      critique: [],
      tags: [],
    });
    expect(names(linked.threads.link("2", "Letter").threads.deleteNote("2", "p"))).toEqual([
      "Letter",
    ]);
    expect(start.threads.deleteNote("2", "?")).toBe(start);
    expect(start.threads.deleteNote("?", "p")).toBe(start);
  });

  test("comment is kept with the link", () => {
    expect(start.threads.comment("1", "Tide", "High").data.cards[0].tags[0].comment).toBe("High");
    expect(start.threads.comment("2", "Tide", "High")).toBe(start);
  });
});

test("a thread is shown in its own colour, or in one that goes with its name", () => {
  const { threads } = new Story(story);
  expect(threads.colourOf("Tide")).toBe("#111111");
  const byName = THREAD_COLORS[hashColorIndex("Letter") % THREAD_COLORS.length];
  expect(threads.colourOf("Letter")).toBe(byName);
});

describe("all", () => {
  test("gives every thread, with its scenes in story order and what belongs to its name", () => {
    const [tide, letter] = new Story({
      ...story,
      chapters: [
        { id: "ch2", title: "" },
        { id: "ch1", title: "" },
      ],
      cards: [
        scene("a", { title: "A", tags: [thread("Tide", "payoff", { id: "ta" })] }),
        scene("b", { title: "B", chapterId: "ch2", tags: [thread("Tide", "setup", { id: "tb" })] }),
        scene("c", { tags: [thread("Gone"), { id: "m", type: "Mood", note: "Tide" }] }),
      ],
    }).threads.all();
    expect(tide.data).toEqual({
      name: "Tide",
      notes: "note",
      colour: "#111111",
      ownColour: "#111111",
      lane: 2,
      isResolved: true,
      links: [
        { id: "tb", cardId: "b", title: "B", role: "setup" },
        { id: "ta", cardId: "a", title: "A", role: "payoff" },
      ],
    });
    expect(letter.data).toEqual({
      name: "Letter",
      notes: "",
      colour: new Story(story).threads.colourOf("Letter"),
      ownColour: null,
      lane: 0,
      isResolved: false,
      links: [],
    });
  });

  test("a link without a name or a role is no trouble", () => {
    const { threads } = new Story({
      ...story,
      threads: [""],
      cards: [scene("1", { tags: [{ id: "x", type: "Thread" }] })],
    });
    expect(threads.all()[0].data.links).toEqual([
      { id: "x", cardId: "1", title: "Scene", role: "" },
    ]);
  });
});

describe("takeOut", () => {
  const start = new Story({
    ...story,
    threadNotes: {},
    cards: [
      scene("1", { tags: [thread("Tide", "setup"), thread("Letter", "setup")] }),
      scene("2", { tags: [thread("Tide"), { id: "m", type: "Mood", note: "Tide" }] }),
      scene("3", { tags: [thread("Tide", "payoff"), thread("Letter", "payoff")] }),
    ],
  });

  test("takes several scenes out of their threads, and settles the first and last again", () => {
    const next = start.threads
      .takeOut([
        { cardId: "1", thread: "Tide" },
        { cardId: "3", thread: "Letter" },
      ])
      .threads.settle().data;
    expect(roles(next, "Tide")).toEqual([null, "setup", "payoff"]);
    expect(roles(next, "Letter")).toEqual(["setup", null, null]);
    expect(next.cards[1].tags).toHaveLength(2);
    expect(next.threads).toEqual(["Tide", "Letter"]);
  });

  test("a scene that isn't in the thread changes nothing", () => {
    const places = [
      { cardId: "2", thread: "Letter" },
      { cardId: "?", thread: "Tide" },
    ];
    expect(start.threads.takeOut(places).data).toBe(start.data);
  });
});

describe("add", () => {
  test("adds a thread, and gives every thread without a row the first free one", () => {
    const next = new Story(story).threads.add(" Storm ").data;
    expect(next.threads).toEqual(["Tide", "Letter", "Storm"]);
    expect(next.threadLanes).toEqual({ Tide: 2, Letter: 0, Storm: 1 });
  });

  test("ignores an empty name, and one that is taken", () => {
    const start = new Story(story);
    expect(start.threads.add("  ")).toBe(start);
    expect(start.threads.add("Tide ")).toBe(start);
  });
});

test("resolve marks a thread, or takes the mark off", () => {
  const { threads } = new Story(story);
  expect(threads.resolve("Letter", true).data.threadResolved).toEqual({ Tide: true, Letter: true });
  expect(threads.resolve("Tide", false).data.threadResolved).toEqual({});
});

test("recolour gives a thread a colour, or takes it back", () => {
  const { threads } = new Story(story);
  expect(threads.recolour("Letter", "#222222").data.threadColors).toEqual({
    Tide: "#111111",
    Letter: "#222222",
  });
  expect(threads.recolour("Tide", null).data.threadColors).toEqual({});
});

test("write keeps the notes on a thread", () => {
  const { threads } = new Story(story);
  expect(threads.write("Letter", "Who?").data.threadNotes).toEqual({
    Tide: "note",
    Letter: "Who?",
  });
});

test("clearLinks takes the scenes out of every thread, and keeps the rest", () => {
  const next = new Story(story).threads.clearLinks().data;
  expect(next).toEqual({ ...story, cards: next.cards });
  expect(next.cards[0].tags).toEqual([{ id: "m", type: "Mood", note: "Tide" }]);
  expect(next.cards[1]).toBe(story.cards[1]);
});

test("clear takes the threads away too, with all that belongs to their names", () => {
  const next = new Story(story).threads.clear().data;
  expect(next).toMatchObject({
    threads: [],
    threadNotes: {},
    threadColors: {},
    threadLanes: {},
    threadResolved: {},
  });
  expect(next.cards[0].tags).toEqual([{ id: "m", type: "Mood", note: "Tide" }]);
  expect(next.cards[0].critique?.map((n) => n.thread)).toEqual(["", ""]);
});

import type { Card, CardTag, StoryState } from "../model/types.ts";

/** A repeatable random number generator (mulberry32). */
export function seeded(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function card(over: Partial<Card> = {}): Card {
  return {
    id: "c0",
    act: null,
    gapIndex: null,
    chapterId: "ch1",
    title: "Scene",
    text: "",
    notes: "",
    tags: [],
    placeholder: "What change turns the plot?",
    customColor: null,
    major: false,
    ...over,
  };
}

export const emptyStory: StoryState = {
  cards: [],
  chapters: [],
  characters: [],
  themes: [],
  threads: [],
};

/** Uses every section, field and tag kind in the save format. */
export const fullStory: StoryState = {
  title: "Zoë’s Reise 🌊",
  chapters: [
    { id: "ch1", title: "Arrival" },
    { id: "ch2", title: "Two\nlines" },
    { id: "ch3", title: "" },
  ],
  chapterColors: { ch1: "#86a6e4", ch3: "#ABCDEF" },
  characters: ["Zoë", "Old Tom", "李雷"],
  themes: ["Loss"],
  threads: ["The letter", "Tide", "Empty one"],
  threadNotes: { "The letter": "Who wrote it?\nNobody knows | yet", Tide: "" },
  threadColors: { "The letter": "#7F77DD" },
  threadLanes: { "The letter": 0, Tide: 2 },
  threadResolved: { Tide: true },
  tagTypes: ["Mood", "Goal"],
  tagLib: [
    {
      id: "t1",
      name: "Zoë",
      type: "Person",
      colour: "#d6e4f7",
      aliases: ["Z", "Zo|e, dear"],
      extra: [],
    },
    { id: "t2", name: "Harbour", type: "", colour: "", aliases: [], extra: ["later", "field"] },
    { id: "t3", name: "Tom", type: "Person", colour: "#d8eed8", aliases: ["Z"], extra: [] },
  ],
  tagRefs: [
    { text: "the captain", mode: "review", candidateTagIds: ["t1", "t3"] },
    { text: "Rose", mode: "ignore", candidateTagIds: [] },
  ],
  tagRes: [{ sceneId: "c1", ref: "the captain", tagId: "t1" }],
  circleStages: ["A", "B", "C", "D", "E", "F", "G", "H"],
  circleStagesHidden: true,
  dichotomy: ["1", "2", "3", "4", "5", "6", "7", "8"],
  dichotomyHidden: true,
  dichotomyMidHidden: false,
  wordGoal: 80000,
  chapterNotes: { ch1: "<p>First | note</p>", ch2: "  " },
  bookNotes: "Line one\n\nLine three",
  parts: [
    { id: "p1", name: "Part | One", chapterIds: ["ch1", "ch2"] },
    { id: "p2", name: "Nothing in it", chapterIds: [] },
  ],
  partNotes: { p1: "About part one" },
  ideas: [
    {
      id: "i1",
      type: "Place",
      x: 14.6,
      y: 20,
      status: "board",
      text: "A | pier\nat night",
      note: "",
      ink: "",
      colour: "",
      extra: [],
    },
    {
      id: "i2",
      type: "Event",
      x: -3,
      y: 0,
      status: "used",
      text: "",
      note: "100% sure",
      ink: "p0:u:a.b.1.1",
      colour: "#ff0000",
      extra: ["x"],
    },
  ],
  cards: [
    card({
      id: "c1",
      act: 1,
      gapIndex: 3,
      title: "Zoë arrives",
      text: "Multi\nline summary",
      notes: "<p>Bold <b>note</b></p>",
      major: true,
      customColor: "#eea6c3",
      words: 12,
      wordTarget: 900,
      trackAngle: 12.5,
      stickers: [{ k: "q" }, { k: "t", l: "ask, again: ok" }],
      draft:
        '<p>Zoë met <mark data-n="n1">the captain</mark> in the Harbour. Tom &amp; Rose waved.</p>',
      critique: [
        { id: "n1", text: "Too soon?", thread: "The letter", quote: "the captain" },
        { id: "n2", text: 'Quote " and | pipe', thread: "", quote: "" },
      ],
      tags: [
        { id: "a", type: "TagLink", tagId: "t1", anchor: "Zoë", comment: "50% | sure" },
        { id: "b", type: "TagLink", tagId: "t2", extra: ["keep"] },
        {
          id: "c",
          type: "Thread",
          role: "setup",
          note: "The letter",
          intensity: 2.5,
          comment: "a\nb",
        },
        { id: "d", type: "Thread", role: "auto", note: "Tide", viaNote: true },
        { id: "e", type: "Mood", char: "Old Tom", direction: "down", note: "Sad\nand wet" },
      ],
    }),
    card({ id: "c2", act: 1, title: "", draft: "Plain draft\n\nwith Zoë twice. Zoë.", words: 0 }),
    card({
      id: "c3",
      chapterId: "ch2",
      act: 1,
      title: "Third",
      tags: [{ id: "f", type: "Thread", role: "auto", note: "The letter" }],
    }),
    card({
      id: "c4",
      chapterId: null,
      title: "Loose",
      placeholder: "",
      tags: [{ id: "g", type: "Goal" }],
    }),
    card({ id: "c5", chapterId: "gone", act: 1, title: "No such chapter", wordTarget: 100 }),
  ],
};

const WORDS = [
  "Zoë",
  "Tom",
  "the captain",
  "Harbour",
  "rain",
  "Red Door",
  "Red Door’s",
  "a",
  "50%",
  "<b>",
  "&amp;",
  "—",
  "🌊",
  "\\",
  "\\n",
  "|",
  "\n",
  '"',
  "- x",
  "## y",
  "",
  "  ",
];

/** An arbitrary story. Unless `tame`, it includes characters the save format has to escape. */
export function randomStory(seed: number, tame = false): StoryState {
  const r = seeded(seed);
  const words = tame ? WORDS.filter((w) => !/[\\|\n]/.test(w)) : WORDS;
  const pick = <T>(list: T[]): T => list[Math.floor(r() * list.length)];
  const some = <T>(n: number, make: (i: number) => T): T[] =>
    Array.from({ length: Math.floor(r() * (n + 1)) }, (_, i) => make(i));
  const text = (n = 6) => some(n, () => pick(words)).join(" ");
  const html = () =>
    some(3, () => `<p>${text().replace(/[<>]/g, "")} <i>${pick(["Zoë", "x"])}</i></p>`).join("");
  const chapters = some(4, (i) => ({ id: `ch${i}`, title: text(3) }));
  const threads = some(4, (i) => `Thread ${i}${pick(["", " é", " (b)"])}`);
  const tagLib = some(4, (i) => ({
    id: `t${i}`,
    name: pick(["Zoë", "Tom", "Harbour", "Red Door"]) + pick(["", ` ${i}`]),
    type: text(1),
    colour: pick(["", "#d6e4f7"]),
    aliases: some(2, () => pick(["Z", "rain", "a|b,c"])),
    extra: some(1, () => "x"),
  }));
  const tag = (i: number): CardTag =>
    pick<CardTag>([
      { id: `x${i}`, type: "TagLink", tagId: `t${i}`, anchor: text(2), comment: text(2) },
      {
        id: `x${i}`,
        type: "Thread",
        role: pick(["auto", "setup", "step"]),
        note: pick([...threads, "Other"]),
        intensity: pick([undefined, 1, 3.5, 9]),
        comment: text(1),
        viaNote: r() > 0.5,
      },
      {
        id: `x${i}`,
        type: "Mood",
        char: text(1),
        direction: pick(["up", "down", ""]),
        note: text(2),
      },
    ]);
  const flag = () => r() > 0.5;
  const record = <T>(keys: string[], make: () => T): Record<string, T> =>
    Object.fromEntries(keys.filter(flag).map((k) => [k, make()]));
  const ids = chapters.map((c) => c.id);
  return {
    title: text(3),
    chapters,
    characters: some(3, () => text(2)),
    themes: some(3, () => text(2)),
    threads,
    tagTypes: some(2, () => text(1)),
    tagLib,
    tagRefs: some(2, () => ({
      text: text(2),
      mode: pick(["ignore", "review", "assign"]),
      candidateTagIds: some(2, (i) => `t${i}`),
    })),
    tagRes: some(2, () => ({ sceneId: "c0", ref: text(1), tagId: pick(["", "t0"]) })),
    threadNotes: record(threads, () => text()),
    threadColors: record(threads, () => "#1D9E75"),
    threadLanes: record(threads, () => Math.floor(r() * 5)),
    threadResolved: record(threads, () => true),
    chapterColors: record(ids, () => "#86a6e4"),
    chapterNotes: record(ids, () => text()),
    bookNotes: text(),
    circleStages: flag() ? Array.from({ length: 8 }, () => text(1)) : [],
    dichotomyHidden: flag(),
    dichotomyMidHidden: pick([undefined, true, false]),
    wordGoal: pick([null, 0, 50000]),
    parts: some(2, (i) => ({ id: `p${i}`, name: text(3), chapterIds: ids.filter(flag) })),
    partNotes: record(["p0", "p1"], () => text()),
    ideas: some(3, (i) => ({
      id: `i${i}`,
      type: text(1),
      x: r() * 900 - 50,
      y: r() * 500,
      status: pick(["board", "parked", "used"]),
      text: text(),
      note: text(),
      ink: "",
      colour: pick(["", "#aabbcc"]),
      extra: [],
    })),
    cards: some(9, (i) =>
      card({
        id: `c${i}`,
        act: flag() ? 1 : null,
        gapIndex: pick([null, 0, 4]),
        chapterId: pick([null, ...ids]),
        title: text(3),
        text: flag() ? html() : text(),
        notes: flag() ? html() : text(),
        draft: pick([undefined, html(), text(12)]),
        words: pick([undefined, null, 0, 250]),
        wordTarget: pick([undefined, null, 700]),
        trackAngle: pick([undefined, null, 0, 33.3]),
        major: flag(),
        customColor: pick([null, "#9fd1a3"]),
        placeholder: text(2),
        stickers: pick([undefined, [], [{ k: "f" }, { k: "t", l: text(2) }]]),
        critique: pick([
          undefined,
          [],
          [{ id: "n1", text: text(), thread: pick(["", ...threads]), quote: text(2) }],
        ]),
        tags: some(4, tag),
      }),
    ),
  };
}

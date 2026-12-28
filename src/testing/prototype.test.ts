// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vite-plus/test";
import { structureBands } from "../model/structure.ts";
import type { BandDrag, BandTarget, StoryState } from "../model/types.ts";
import { loadPrototype, port } from "./prototype.ts";
import type { Port } from "./prototype.ts";
import { card, emptyStory, fullStory, randomStory, seeded } from "./stories.ts";

const proto = loadPrototype(Object.keys(port));
const stories: StoryState[] = [
  emptyStory,
  fullStory,
  ...Array.from({ length: 300 }, (_, i) => randomStory(i + 1)),
];
const compared = new Set<string>();

/** Runs the same call on both versions, with the same "random" ids, and compares the results. */
function same<T>(name: keyof Port, call: (version: Port) => T): T {
  compared.add(name);
  const run = (version: Port): T => {
    const random = vi.spyOn(Math, "random").mockImplementation(seeded(7));
    try {
      return call(version);
    } finally {
      random.mockRestore();
    }
  };
  const actual = run(port);
  expect(actual, name).toEqual(run(proto));
  return actual;
}

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-28T12:00:00Z") });
  localStorage.clear();
  sessionStorage.clear();
});
afterEach(() => {
  vi.useRealTimers();
});

describe("the port behaves like the prototype", () => {
  test("constants", () => {
    const protoValues: Record<string, unknown> = { ...proto };
    for (const [name, value] of Object.entries(port)) {
      if (typeof value === "function") continue;
      expect(value, name).toEqual(protoValues[name]);
      compared.add(name);
    }
  });

  test("opening files the prototype saved", () => {
    for (const s of stories) {
      const md = proto.cardsToMarkdown(s);
      same("markdownToCards", (v) => v.markdownToCards(md));
      same("hasOldActs", (v) => v.hasOldActs(md));
    }
    for (const md of [
      "",
      "nonsense",
      "## Cards\n### A\n- act: 3\n- legacyAct: 2\n- values:\n  - x\n",
      "- act: 2",
      "## Cards\n### Only\n- tags:\n  - Goal | A\n- critique:\n  - {bad}\n",
      "## Tags\n- t | %E0%A4%A\n",
      "## CHAPTERS\n- solo\n## Unknown\n- x\n",
    ]) {
      same("markdownToCards", (v) => v.markdownToCards(md));
      same("hasOldActs", (v) => v.hasOldActs(md));
    }
  });

  test("saving files, apart from the format version", () => {
    for (let seed = 1; seed <= 300; seed++) {
      const s = randomStory(seed, true);
      same("cardsToMarkdown", (v) => v.cardsToMarkdown(s).replace("## FormatVersion\n- 2\n\n", ""));
    }
  });

  test("cards", () => {
    same("uid", (v) => v.uid());
    same("freshDefaultChapters", (v) => v.freshDefaultChapters());
    const starters = same("freshDefaultCards", (v) => v.freshDefaultCards("ch1"));
    same("starterCardIds", (v) =>
      v.starterCardIds([...starters, { ...starters[0], id: "z", text: "x" }]),
    );
    for (const f of ["all", null, undefined, "ch1", ["ch1"], ["ch1", "ch2"], []]) {
      same("scopeIds", (v) => v.scopeIds(f));
      same("scopeFirst", (v) => v.scopeFirst(f));
      same("scopeSingle", (v) => v.scopeSingle(f));
      same("scopeWithout", (v) => v.scopeWithout(f, "ch1"));
      same("inScope", (v) => [v.inScope(f, "ch1"), v.inScope(f, "ch9")]);
      if (f) same("filterByChapter", (v) => v.filterByChapter(fullStory.cards, f));
    }
    for (const ids of [[], ["a"], ["a", "b"]]) same("scopeOf", (v) => v.scopeOf(ids));
    for (const s of stories) {
      same("getPlacedInOrder", (v) => [
        v.getPlacedInOrder(s.cards, s.chapters),
        v.getPlacedInOrder(s.cards),
      ]);
      const order = same("chronoOrderMap", (v) => v.chronoOrderMap(s.cards, s.chapters));
      same("numberThreadSteps", (v) =>
        v.numberThreadSteps(s.cards.map((c) => ({ cardId: c.id })).reverse(), order),
      );
      same("autoDistributeGaps", (v) => v.autoDistributeGaps(s.cards));
      const ids = s.cards.map((c) => c.id);
      s.cards.forEach((c, i) => {
        const other = ids[(i + 2) % ids.length];
        for (const d of [-1, 1]) {
          same("nudgeWithActAdoption", (v) => v.nudgeWithActAdoption(s.cards, i, d));
          same("moveByOne", (v) => v.moveByOne(s, [c.id, other], d));
        }
        for (const spec of [
          { act: null },
          { act: 1, chapterId: "ch2", beforeId: other },
          { act: 1, afterId: other },
          { act: 1, beforeId: "none" },
        ])
          same("relocateCard", (v) => v.relocateCard(s.cards, c.id, spec));
        for (const pos of ["before", "after"] as const)
          same("bookDrop", (v) => [
            v.bookDrop(s, c.id, other, pos),
            v.bookDrop(s, c.id, other, pos, true),
          ]);
      });
    }
  });

  test("tags", () => {
    for (const x of ["  Zoë ", "", null, undefined]) same("tagKey", (v) => v.tagKey(x));
    for (const s of stories) {
      const lib = s.tagLib ?? [];
      const a = lib[0]?.id ?? "none";
      const b = lib[1]?.id ?? "none";
      const c0 = s.cards[0]?.id ?? "none";
      same("tagAdd", (v) => [
        v.tagAdd(s, { name: " New ", aliases: ["q", "q", " "] }),
        v.tagAdd(s, { name: "zoë" }),
        v.tagAdd(s, { name: " " }),
      ]);
      same("tagUpdate", (v) => v.tagUpdate(s, a, { colour: "#000000" }));
      same("tagRename", (v) => [
        v.tagRename(s, a, "Nina"),
        v.tagRename(s, a, "Tom"),
        v.tagRename(s, a, ""),
      ]);
      same("tagAliasAdd", (v) => [v.tagAliasAdd(s, a, "zed"), v.tagAliasAdd(s, a, "Z")]);
      same("tagAliasRemove", (v) => v.tagAliasRemove(s, a, "Z"));
      same("tagDelete", (v) => v.tagDelete(s, a));
      same("tagLink", (v) => [v.tagLink(s, c0, b), v.tagLink(s, c0, a, { anchor: "x" })]);
      same("tagUnlink", (v) => v.tagUnlink(s, c0, s.cards[0]?.tags[0]?.id ?? "none"));
      same("tagMerge", (v) => [v.tagMerge(s, a, b), v.tagMerge(s, b, a), v.tagMerge(s, a, a)]);
      same("tagRefSet", (v) => [
        v.tagRefSet(s, { text: "Rose", mode: "assign" }),
        v.tagRefSet(s, { text: "New", mode: "bad" }),
        v.tagRefSet(s, { text: " " }),
      ]);
      same("tagResolve", (v) => [
        v.tagResolve(s, "c1", "The Captain", "t3"),
        v.tagResolve(s, "c9", "x", ""),
      ]);
      same("scanProject", (v) => [v.scanProject(s), v.scanProject(s, { summary: true })]);
      same("tagFormsMap", (v) => v.tagFormsMap(s));
      same("tagSafeForms", (v) => lib.map((t) => v.tagSafeForms(s, t.id)));
      same("findUnassigned", (v) => v.findUnassigned(s));
      for (const c of s.cards) {
        const text = same("sceneScanText", (v) => v.sceneScanText(c, { summary: true }));
        same("scanScene", (v) => v.scanScene(c, s));
        same("scanText", (v) => v.scanText(text, s.tagLib, s.tagRefs));
        same("refContext", (v) => [v.refContext(c, "the captain"), v.refContext(c, "(")]);
        same("tagReplaceIn", (v) =>
          v.tagReplaceIn(text, s, new Set(["zoë", "tom"]), (m) => `[${m}]`),
        );
      }
      for (const o of [
        { drafts: true },
        { drafts: true, text: true, rename: true },
        { drafts: true, onlyTagged: true },
      ])
        same("tagReplaceApply", (v) => v.tagReplaceApply(s, a, ["zoë", "z", "tom"], "Nina", o));
    }
  });

  test("threads", () => {
    same("threadMapKey", (v) => [
      v.threadMapKey({ a: 1 }, "a", "b"),
      v.threadMapKey(undefined, "a", "b"),
    ]);
    for (const s of stories) {
      const t = s.threads[0] ?? "None";
      const c = s.cards[s.cards.length - 1]?.id ?? "none";
      same("threadRename", (v) => [
        v.threadRename(s, t, "Renamed"),
        v.threadRename(s, t, s.threads[1] ?? ""),
        v.threadRename(s, t, t),
      ]);
      same("threadAddRole", (v) => v.threadAddRole(s, t, c, "auto"));
      same("threadNewCard", (v) => v.threadNewCard(s, t, "New", "step", "ch1"));
      same("threadDelete", (v) => v.threadDelete(s, t));
      same("settleThreadRoles", (v) => v.settleThreadRoles(s));
      const linked = same("threadLinkScene", (v) => v.threadLinkScene(s, c, t));
      same("threadUnlinkScene", (v) => [
        v.threadUnlinkScene(linked, c, t),
        v.threadUnlinkScene(s, c, ""),
      ]);
    }
  });

  test("drafts and words", () => {
    const samples = [
      undefined,
      null,
      "",
      "plain\ntext\n\nnew <b",
      "<p>a &lt; b&nbsp;c<br>d</p><ul><li>e</li></ul>",
      ...stories.flatMap((s) => s.cards.flatMap((c) => [c.draft, c.text])),
    ];
    for (const x of samples) {
      same("isHtmlDraft", (v) => v.isHtmlDraft(x));
      same("draftToText", (v) => v.draftToText(x));
      same("draftWords", (v) => v.draftWords(x));
      same("escHtml", (v) => v.escHtml(x));
      same("draftToHtml", (v) => v.draftToHtml(x));
      same("withDraft", (v) => [
        v.withDraft(card({ draft: "old words" }), x ?? ""),
        v.withDraft(card(), x ?? ""),
      ]);
      same("mapDraftText", (v) => v.mapDraftText(x ?? "", (t) => t.toUpperCase()));
    }
    for (const c of fullStory.cards)
      same("orderNotesByText", (v) => [
        v.orderNotesByText(c.critique, c.draft),
        v.orderNotesByText([...(c.critique ?? [])].reverse(), c.draft),
      ]);
    for (const x of ["1,200 words", "", null, 45, "none"])
      same("parseWords", (v) => v.parseWords(x));
    for (const n of [0, 999.6, 1234567]) same("fmtWords", (v) => v.fmtWords(n));
    for (const s of stories)
      for (const goal of [null, 0, 500, 80000])
        same("wordStats", (v) => {
          const { targetOf, ...rest } = v.wordStats(s.cards, goal);
          return { ...rest, targets: s.cards.map(targetOf) };
        });
  });

  test("colours, stickers and ideas", () => {
    for (const x of ["", "abc", "Zoë 🌊"]) same("hashColorIndex", (v) => v.hashColorIndex(x));
    for (const x of ["#86a6e4", "ffffff", "#000000"]) same("darkenHex", (v) => v.darkenHex(x, 0.3));
    for (const x of [
      "#ABC",
      "#a1b2c3",
      "rgb(1, 2,300)",
      "rgba(9,9,9,.5)",
      "red",
      "",
      null,
      undefined,
    ])
      same("normColour", (v) => v.normColour(x));
    const list = [{ k: "q" }, { k: "t", l: "a, b: c" }];
    same("stickersOf", (v) => [
      v.stickersOf(null),
      v.stickersOf(card()),
      v.stickersOf(card({ stickers: list })),
    ]);
    same("stickerApply", (v) => [
      v.stickerApply(list, "q"),
      v.stickerApply([], "t", " hi "),
      v.stickerApply([], "t"),
      v.stickerApply(list, "f", "no"),
    ]);
    const md = same("stickersToMd", (v) => v.stickersToMd(list));
    for (const x of [md, "", "zz,q", "t:%E0%A4%A"])
      same("stickersFromMd", (v) => v.stickersFromMd(x));
    for (const x of ["Place", "nope"]) same("ideaType", (v) => v.ideaType(x));
    const ink = same("encodeInk", (v) =>
      v.encodeInk([
        {
          k: "p",
          c: 2,
          w: 3.2,
          p: [
            [10, 20],
            [12, 5],
          ],
        },
        { k: "m", c: 0, w: 1, p: [] },
        { k: "e", c: 1, w: 9, p: [[-4, 0]] },
      ]),
    );
    for (const x of [ink, "", null, "x0:1:1.1", "p0:1", "p0:zz:a", "p9:0:1.2.3"])
      same("decodeInk", (v) => v.decodeInk(x));
  });

  test("book structure", () => {
    for (const s of stories) {
      const bands = same("structureBands", (v) => v.structureBands(s.chapters, s.parts));
      same("mergeNoPart", (v) => v.mergeNoPart(bands));
      const drags: BandDrag[] = [
        ...s.chapters.map((c): BandDrag => ({ t: "ch", id: c.id })),
        ...bands.flatMap((b): BandDrag[] => [
          { t: "part", key: b.key },
          { t: "unpart", key: b.key },
        ]),
      ];
      const targets: BandTarget[] = [
        ...s.chapters.map((c): BandTarget => ({ t: "card", id: c.id })),
        ...bands.map((b): BandTarget => ({ t: "band", key: b.key })),
        { t: "new" },
        { t: "none" },
      ];
      for (const d of drags)
        for (const t of targets)
          same("structureDrop", (v) => v.structureDrop(bands, d, t, "Fresh"));
    }
    expect(structureBands([], [])).toEqual([]);
  });

  test("manuscript import", () => {
    const raw =
      "intro\n# Chapter 1: Zoe arives\r\nShe *ran* and **fell**.\n\n_ok_ a_b_c\n## Third ##\ntext\n### Empty\n#### Brand new\n- <b>x</b>";
    for (const x of ["Chapter 12 - The End!", "", "3. Café", null])
      same("normTitle", (v) => v.normTitle(x));
    for (const [a, b] of [
      ["", "abc"],
      ["kitten", "sitting"],
      ["the old harbour", "old harbour"],
      ["same", "same"],
    ]) {
      same("editDistance", (v) => v.editDistance(a, b));
      same("titleSimilarity", (v) => v.titleSimilarity(a, b));
    }
    same("mdToDraftHtml", (v) => v.mdToDraftHtml(raw));
    same("parseDraftSections", (v) => v.parseDraftSections(raw));
    const sections = same("sectionsFromMarkdown", (v) => v.sectionsFromMarkdown(raw));
    for (const s of [fullStory, { ...emptyStory, cards: port.freshDefaultCards("ch1") }]) {
      const match = same("autoMatchSections", (v) => v.autoMatchSections(sections, s.cards));
      const moved = same("reassign", (v) => v.reassign(match, 1, match[0].target));
      same("reassign", (v) => [v.reassign(match, 0, "skip"), v.reassign(match, 0, "new")]);
      for (const p of [null, { mode: "acts", begin: 25, end: 90 }, { mode: "unplaced" }])
        same("applyScrivenerImport", (v) => [
          v.applyScrivenerImport(s, sections, match, true, true, p),
          v.applyScrivenerImport(s, sections, moved, false, false, p),
        ]);
    }
  });

  test("autosave and preferences", () => {
    const steps = (v: Port) => {
      localStorage.clear();
      sessionStorage.clear();
      localStorage.setItem("storyshape:auto:broken", "{");
      for (let i = 0; i < 10; i++) {
        vi.setSystemTime(1_800_000_000_000 + i * 1000);
        v.writeAutosave(i === 3 ? "" : `Story ${i}`, `md ${i}`, "on");
      }
      v.writeAutosave("Story 9", "session copy", "session");
      const all = v.listAutosaves();
      const read = v.readAutosaves();
      v.dropAutosaveKey("storyshape:auto:Story 9");
      const dropped = v.listAutosaves();
      const stored = [
        v.storeFor("local") === localStorage,
        v.storeFor("session") === sessionStorage,
      ];
      v.clearAutosaves();
      return {
        all,
        read,
        dropped,
        stored,
        left: v.listAutosaves(),
        keys: Object.keys(localStorage),
      };
    };
    const out = same("writeAutosave", steps);
    expect(out.all.length).toBe(9);
    for (const n of [
      "listAutosaves",
      "readAutosaves",
      "dropAutosaveKey",
      "clearAutosaves",
      "storeFor",
    ])
      compared.add(n);
    same("lsSetCls", (v) => {
      localStorage.clear();
      localStorage.setItem("k", "old");
      const before = v.lsGetCls("k");
      v.lsSetCls("k", "new");
      const after = v.lsGetCls("k");
      v.lsDelCls("k");
      return [before, after, v.lsGetCls("k"), Object.keys(localStorage)];
    });
    compared.add("lsGetCls").add("lsDelCls");
    for (const p of [
      null,
      {},
      {
        order: ["Words", "Scene", "Wheel", "Wheel", "x"],
        hidden: ["Chapters", "x"],
        start: "Words",
      },
      { start: "x" },
    ])
      same("normaliseTabPrefs", (v) => v.normaliseTabPrefs(p));
    for (const raw of [null, "{", '{"start":"Book","hidden":["Tags"]}'])
      same("loadTabPrefs", (v) => {
        localStorage.clear();
        if (raw !== null) localStorage.setItem(v.TABS_KEY, raw);
        return v.loadTabPrefs();
      });
  });

  test("cleaning HTML", () => {
    const samples = [
      null,
      "",
      "text",
      "<p></p>",
      '<h1>T</h1><div>a<script>x</script><b style="font-weight:400">n</b><strong>s</strong></div>',
      '<mark data-n="n1">m</mark><mark data-n="&quot;x">q</mark>',
      '<p style="color:#b3261e;background:#ffff00">c <font color="#00f">f</font></p>',
      "<ul><li><p>a</p></li></ul><ol><li>b</li></ol>",
      '<p onclick="x()">k<img src=x onerror=y><a href="javascript:z">l</a></p>',
      '<span style="color:rgb(250,250,250)">pale</span><i>i</i><em style="font-style:normal">e</em><u>u</u><br>',
      fullStory.cards[0].draft,
    ];
    for (const x of samples)
      for (const o of [
        [true, true, false],
        [false, true, true],
        [false, false, false],
      ] as const)
        same("sanitizeDraftHtml", (v) => v.sanitizeDraftHtml(x, ...o));
    same("pasteHtml", (v) => [
      v.pasteHtml("<p>plain</p>"),
      v.pasteHtml('<p class="a">styled <b>bold</b></p>'),
    ]);
  });

  test("scenes under their chapters", () => {
    for (const s of stories)
      same("detailGroups", (v) =>
        v.detailGroups(
          s.chapters,
          s.cards.map((c, i) => ({ c, i })),
        ),
      );
  });

  test("choosing scenes", () => {
    const r = seeded(5);
    const order = ["a", "b", "c", "d", "e"];
    const clicks = Array.from({ length: 300 }, () => ({
      id: [...order, "x"][Math.floor(r() * 6)],
      keys: { shiftKey: r() > 0.5, metaKey: r() > 0.8, ctrlKey: r() > 0.8 },
    }));
    same("nextSelection", (v) => {
      const anchor = { current: null };
      let ids: string[] = [];
      return clicks.map(({ id, keys }) => (ids = v.nextSelection(ids, id, keys, order, anchor)));
    });
  });

  test("links and palette colours", () => {
    for (const text of [
      null,
      "none",
      "See https://a.example/x, (http://b.example) and https://a.example/x.",
      'HTTPS://C.example/?q="1" http:// https://[bad',
    ])
      same("extractLinks", (v) => v.extractLinks(text));
    for (const h of [0, 40, 200, 359]) same("hslHex", (v) => v.hslHex(h, 63, 41));
  });

  test("neon colours", () => {
    const r = seeded(9);
    for (let i = 0; i < 500; i++) {
      const hex = `#${Math.floor(r() * 0x1000000)
        .toString(16)
        .padStart(6, "0")}`;
      same("neonStr", (v) => v.neonStr(hex));
    }
    for (const hex of ["#000000", "#ffffff", "#808080", "#ff0000", "#c8c8c8"])
      same("neonStr", (v) => v.neonStr(hex));
  });

  test("every ported name was compared", () => {
    expect(Object.keys(port).filter((name) => !compared.has(name))).toEqual([]);
  });
});

test("the sample stories are varied enough to mean something", () => {
  expect(stories.some((s) => s.cards.length > 5)).toBe(true);
  expect(Object.keys(port.chronoOrderMap(fullStory.cards, fullStory.chapters))).toHaveLength(5);
});

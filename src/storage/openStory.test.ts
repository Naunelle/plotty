// @vitest-environment jsdom
import { describe, expect, test } from "vite-plus/test";
import type { StoryState } from "../model/types.ts";
import { card, emptyStory, fullStory } from "../testing/stories.ts";
import { cardsToMarkdown, markdownToCards } from "./markdown.ts";
import { openStory, sanitizeStory } from "./openStory.ts";

const reopen = (s: StoryState) => markdownToCards(cardsToMarkdown(s));

describe("save format fixes", () => {
  test("files with Windows line endings open in full", () => {
    const md = cardsToMarkdown(fullStory);
    const withoutTagIds = (s: StoryState) => JSON.stringify(s).replace(/"id":"[a-z0-9]{8,}"/g, "");
    const crlf = markdownToCards(md.replace(/\n/g, "\r\n"));
    expect(crlf.cards).toHaveLength(5);
    expect(withoutTagIds(crlf)).toBe(withoutTagIds(markdownToCards(md)));
  });

  test.each([
    "A | B",
    "C:\\new\\path",
    "ends with \\",
    "\\p \\\\n",
    "two\nlines",
    "a\r\nb",
    "x\u2028y\u2029z",
  ])("the name %j survives everywhere", (name) => {
    const s: StoryState = {
      ...emptyStory,
      title: name,
      chapters: [{ id: "ch1", title: name }],
      chapterNotes: { ch1: name },
      characters: [name],
      themes: [name],
      threads: [name],
      tagTypes: [name],
      threadNotes: { [name]: name },
      threadColors: { [name]: "#111111" },
      threadLanes: { [name]: 3 },
      threadResolved: { [name]: true },
      circleStages: Array<string>(8).fill(name),
      dichotomy: Array<string>(8).fill(name),
      bookNotes: name,
      parts: [{ id: "p1", name, chapterIds: ["ch1"] }],
      partNotes: { p1: name },
      cards: [
        card({
          title: name,
          text: name,
          notes: name,
          draft: name,
          placeholder: name,
          words: 1,
          tags: [
            { id: "", type: "Thread", role: "setup", note: name },
            { id: "", type: name, char: name, direction: "up", note: name },
          ],
        }),
      ],
    };
    const back = reopen(s);
    back.cards[0].tags.forEach((t) => (t.id = ""));
    expect(back).toMatchObject(s);
  });

  test("files without a version keep their original meaning", () => {
    const old =
      "## Title\n- a\\\\nb \\p\n\n## Threads\n- x\\ny\n\n## Chapters\n- ch1 | One | cut\n";
    const s = markdownToCards(old);
    expect(s.title).toBe("a\\\nb \\p");
    expect(s.threads).toEqual(["x\\ny"]);
    expect(s.chapters[0].title).toBe("One");
  });
});

describe("opening a file cleans its HTML", () => {
  const bad =
    '<p>Hi <img src=x onerror="alert(1)"><script>alert(2)</script><b onclick="x()">there</b></p>';
  const good = "<p>Hi <b>there</b></p>";

  test("in every rich text field", () => {
    const s = openStory(
      cardsToMarkdown({
        ...emptyStory,
        chapters: [{ id: "ch1", title: "One" }],
        parts: [{ id: "p1", name: "P", chapterIds: ["ch1"] }],
        bookNotes: bad,
        chapterNotes: { ch1: bad },
        partNotes: { p1: bad },
        cards: [
          card({
            text: bad,
            notes: bad,
            draft: bad,
            critique: [{ id: "n1", text: bad, thread: "", quote: "" }],
            tags: [
              { id: "a", type: "TagLink", tagId: "t1", comment: bad },
              { id: "b", type: "Thread", role: "auto", note: "Tide", comment: bad },
            ],
          }),
        ],
      }),
    );
    expect(s).toMatchObject({
      bookNotes: good,
      chapterNotes: { ch1: good },
      partNotes: { p1: good },
    });
    expect(s?.cards[0]).toMatchObject({
      text: good,
      notes: good,
      draft: good,
      critique: [{ text: good }],
      tags: [{ comment: good }, { comment: good }],
    });
  });

  test("but keeps note marks, colours and plain text", () => {
    const draft =
      '<p>a <mark data-n="n1">b</mark> <span style="color:#b3261e">c</span> <span style="background-color:#ffff00">d</span></p><ul><li>e &amp; f</li></ul>';
    const s = openStory(
      cardsToMarkdown({ ...emptyStory, cards: [card({ draft, text: "1 < 2\n\nand <img>" })] }),
    );
    expect(s?.cards[0]).toMatchObject({ draft, text: "1 < 2\n\nand <img>" });
  });

  test("files from the old act structure are refused", () => {
    expect(openStory("## Cards\n### A\n- act: 2\n")).toBeNull();
  });
});

test("sanitizeStory keeps a scene without text as it is", () => {
  const story = markdownToCards(cardsToMarkdown({ ...emptyStory, cards: [card()] }));
  expect(sanitizeStory(story)).toEqual(story);
  expect("draft" in sanitizeStory(story).cards[0]).toBe(false);
});

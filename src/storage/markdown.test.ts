import { expect, test } from "vite-plus/test";
import { card, emptyStory } from "../testing/stories.ts";
import { cardsToMarkdown, hasOldActs, markdownToCards } from "./markdown.ts";

test("hasOldActs finds files from before the current act structure", () => {
  expect(hasOldActs("## Cards\n### A\n- act: 2\n")).toBe(true);
  expect(hasOldActs("## Cards\n### A\n- act: 1\n")).toBe(false);
  expect(hasOldActs("")).toBe(false);
});

test("a small story is saved as readable Markdown", () => {
  expect(
    cardsToMarkdown({
      ...emptyStory,
      title: "My | book",
      chapters: [{ id: "ch1", title: "One" }],
      threads: ["Tide"],
      cards: [card({ id: "c1", act: 1, title: "Start", text: "It begins", major: true })],
    }),
  ).toMatchInlineSnapshot(`
    "# STORY PLOT DATA

    ## FormatVersion
    - 2

    ## Title
    - My | book

    ## Chapters
    - ch1 | One

    ## ChapterColors


    ## Characters


    ## Themes


    ## Threads
    - Tide

    ## ThreadNotes
    - Tide | 

    ## ThreadColors


    ## ThreadResolved


    ## ThreadLanes


    ## TagTypes


    ## CircleStages
    - You
    - Need
    - Go
    - Search
    - Find
    - Take
    - Return
    - Change

    ## CircleStagesHidden
    - false

    ## Dichotomy
    - Order
    - Chaos
    - Ignorance
    - Enlightenment
    - Familiar
    - Unfamiliar
    - Death
    - Life

    ## DichotomyHidden
    - false

    ## DichotomyMiddleHidden
    - false

    ## WordGoal
    - 

    ## ChapterNotes


    ## BookNotes
    - 

    ## Parts


    ## PartNotes


    ## Cards

    ### Start
    - id: c1
    - chapterId: ch1
    - act: 1
    - gapIndex: 
    - major: true
    - color: 
    - words: 
    - wordTarget: 
    - trackAngle: 
    - placeholder: What change turns the plot?
    - text: It begins
    - notes: 
    - tags:

    ---

    "
  `);
});

test("anything that isn't a story file opens as a story with one empty chapter", () => {
  for (const md of ["", "nonsense", "## Unknown\n- x\n"]) {
    expect(markdownToCards(md)).toMatchObject({
      cards: [],
      chapters: [{ title: "Chapter 1" }],
      threads: [],
    });
  }
});

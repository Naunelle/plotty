# Count

> **In question.** Plotty is a tool for planning plots. Whether counting words and setting goals belong in it is [open](open-questions.md#still-open). Ask the owner before building this page.

Words and targets, for the book and for each scene. How shares and totals are worked out is in [Story model](story-model.md#goals-and-targets).

## Totals

Four figures at the top. They always cover the whole book, and a line says so when only some chapters show:

| Figure                    | Shows                                                     | When there is nothing to show |
| ------------------------- | --------------------------------------------------------- | ----------------------------- |
| **Total**                 | Words of all counted scenes                               | 0                             |
| **Goal**                  | A field for the book's goal                               | "not set"                     |
| **Remaining**             | Goal minus total, never below 0                           | "—" without a goal            |
| **Avg per written scene** | Total divided by the number of scenes with words, rounded | "—" with no written scene     |

"Include unplaced scenes in the totals" decides whether unplaced scenes count. It is the same setting as in the [word meter](page-frame.md#word-meter), is off when the app opens, and isn't remembered.

## Targets for all scenes

A row that begins "Targets for all N counted scenes:" with:

- **"Divide goal equally (N each)":** gives every counted scene the same target: the goal divided by the number of counted scenes, rounded. It replaces targets that were set. It is off without a goal.
- **A number and "Set all":** gives every counted scene that target. It is off until the number is above 0.
- **"Clear all targets":** takes the target off every counted scene.
- "Undo reverts these." Each is one step of Undo.

These also cover the whole book.

## The table

One row for each scene in the chosen chapters, in story order.

| Column       | Shows                                                                                                             |
| ------------ | ----------------------------------------------------------------------------------------------------------------- |
| **Scene**    | Its title. An unplaced scene that isn't counted is faded and says "· unplaced, not counted"                       |
| **Chapter**  | The chapter's title, on its colour                                                                                |
| **Words**    | A field. For a scene with text, it shows the count of the text and can't be changed                               |
| **Target**   | A field for the scene's own target. When empty it shows the scene's share as "~N", or "auto" if it has none       |
| **Progress** | A bar: words as a part of the target, up to full. Without any target, as a part of the longest scene in the table |

Clicking a row makes it the scene that Edit scene, the scene text panel and the Jotter follow.

## Below the table

- When there is a goal and unwritten scenes without a target: "N unwritten scenes share the remaining N words: about N each."
- With two or more counted scenes, and a goal or any words: a line chart, "Cumulative words by scene order". A solid line adds up the words scene by scene. With a goal, the title ends "vs. even pace to goal" and a dashed line rises evenly to the goal.

With no scenes, the figures are zero, the table is empty, and nothing breaks.

## Checks

- Goal 10,000, one scene of 4,000 words, three unwritten scenes without targets: each shows "~2,000". Give one of them a target of 3,000: the other two show "~1,500".
- Clearing a target brings back the share.
- Clearing the words of a scene without text leaves no count, not zero.

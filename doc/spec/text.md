# Text

The same story as in the other views, seen as text. One scene follows another in a single column that looks continuous, so that the story can be read from beginning to end.

## The column

- Scenes of the chosen chapters follow each other in story order, and scroll as one page. There are no boxes, cards or page breaks between them.
- Where a scene begins, its title stands in small letters above its text, with its colour dot. Where a chapter begins, its title stands above that as a heading. Chapters don't interrupt the column in any other way.
- A scene shows its [main text](story-model.md#a-scenes-summary-and-main-text). **Without one, it shows its summary,** in a lighter style that can be told from main text at a glance. So a plan that is only summaries can be read from start to finish too. With neither, only the title shows, and a pale "Write the summary, or the main text".
- Unplaced scenes come after the placed ones of their chapter, marked "unplaced".
- Opening the view scrolls to the scene that was last clicked in any view, or else starts at the top.
- A long story opens and scrolls without a delay that can be seen.
- With no scenes at all it says "No scenes yet." and offers "+ Add scene".

A tag or stamp filter fades the other scenes to 30%. They can still be read and edited.

## Editing in place

Clicking into a text starts editing it there, with the tools described in [Writing text](writing-text.md) in one bar at the top. The bar acts on the text that has the focus.

- What shows is what is edited: the main text, or the summary where there is no main text.
- "Write main text", at the title of a scene without one, starts an empty main text. The summary stays, folded above it. If the main text is left empty, the summary shows as before.
- The title is edited by clicking it.
- With the cursor at the end of a scene, `Down` goes on into the next. `Backspace` at the start of a scene never joins it to the one before.
- Double-clicking a title opens [Edit scene](shared-windows.md#edit-scene).
- `Delete`, `U` and the arrow keys do nothing to scenes here, because this view is for typing. There is no right-click menu.

## The contents

A list of chapters and scenes at the left, which can be hidden. It is for finding the way and for changing the order.

- Clicking a scene scrolls the column to it. The scene being read is marked in the list as the column scrolls.
- A row shows the title, the number of words in the main text, and stamps.
- "+ Add scene" on a chapter's heading adds "New Card" after the chapter's last scene and puts the cursor in it. The new scene is placed if the one before it is, and unplaced if that one is or if the chapter was empty.
- Dragging a scene onto the top half of another puts it before that one, and onto the bottom half after it. It takes the other scene's chapter, and is placed or unplaced like that scene.
- Clicking a chapter's heading folds or unfolds it in the list. The column always shows every scene. "Fold all" and "Unfold all" do it for every chapter.
- The edge between the list and the column can be dragged, and moved with the arrow keys when it has the focus. The list is 180 to 800 pixels wide and starts at 300.
- What is folded, the width, and whether the list is hidden are remembered on this device.

## The bar

"Total N words", which counts the main texts that are shown, "Contents", which shows or hides the list, "Import text", "Import from Scrivener", which opens the [manuscript import](import.md), and "Colours".

If [passage notes](writing-text.md#notes-on-the-text) stay, which is [open](open-questions.md#still-open), "+ Add note" and "Notes" are here too. They act on the scene that has the cursor.

## Import text

A quick way to paste text for scenes that already exist. "Import text" opens a box that says: "Paste text with each scene under a heading line (# Title) that matches a scene title. Matched scenes get that text; their existing text is replaced."

- A heading is a line with one to six `#`, a space and a title. `#` at the end of the line is ignored. Text before the first heading is ignored.
- A heading matches the first scene in the story, not already matched, whose title is the same without regard to capitals and to extra spaces.
- While typing it shows "N sections found, M matched to scenes." and "Not matched (ignored):" with those titles.
- "Import M scenes" replaces the text of the matched scenes. Empty lines separate paragraphs. A heading with nothing under it leaves its scene as it was. One Undo brings all the old texts back.
- "Cancel" closes the box and changes nothing.

## Checks

- Three scenes of which the second has only a summary read as one column: text, a lighter summary, text.
- After typing three words in a scene's empty main text, its row, the total and the word meter have gone up by three. Typing in a summary changes none of them.
- Moving a scene to another chapter in Scenes moves its text in the column.
- Pressing `Backspace` at the start of a scene deletes nothing.
- Pasting "# the STORM" matches a scene named "The storm".

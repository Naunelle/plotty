# Staves

A chart of strength by scene, from the beginning of the story to its end, drawn as music. It shows where each tag or thread is strong or weak, and where the whole story rises and falls. The musical look is a choice of style and carries no meaning of its own.

The author chooses which tags to see. Each thread, and each chosen tag, is a stave. Each of its scenes is a note, and the height of a note is how strongly it is felt there: the [strength](story-model.md#linking-a-tag-to-a-scene) of a tag, or the [intensity](story-model.md#intensity) of a thread.

The rest of this page describes the staves of threads, which have five lines for 1 to 5. A tag's strength can also be zero or negative. How its stave shows and sounds then is [open](open-questions.md#still-open). A note at zero must be there to see, because it isn't the same as a scene without the tag.

It is marked as an experiment in its help. With no threads that have scenes it says "No threads yet — add a thread to a scene to see it here."

## The score

- Scenes of the chosen chapters run from left to right in story order, one column of 44 pixels each. Their numbers are at the bottom, with the title on hover. The score scrolls sideways when it is wide.
- Bar lines separate chapters, with the chapter's title above.
- Threads with at least one scene showing each have a stave, in the order of the story's list of threads. The name is at the left, cut to 22 characters. A line in the thread's colour joins its notes.
- Unplaced scenes are included.

### Notes

| Role  | Looks                     |
| ----- | ------------------------- |
| Start | Hollow                    |
| Step  | Small and filled          |
| End   | Larger, filled and ringed |

Height is the intensity: 1 is the bottom line, 5 the top line, and halves are the spaces between. A note without one is drawn at 3, the middle line.

Hovering a note shows small arrows for up and down, and a pop-up: the scene's title; its chapter and "Scenes" or "Unplaced"; the thread, the role and "intensity N" or "intensity not set"; and "Also:" with the scene's other threads.

### Overall energy

A strip at the bottom adds the intensities of all threads in each scene, counting an unset one as 3. The highest point fills the strip.

## Changing notes

- Dragging a note up or down by 4 pixels or more sets its intensity in steps of 0.5 from 1 to 5. The score follows while dragging, and one Undo reverts it.
- With a note focused, `Up` and `Down` change its intensity by 0.5.
- Click selects a note. `Cmd`+click or `Shift`+click adds or removes one. There is no range here. `Escape` or a click on empty space clears the selection.
- Double-click opens the scene in Edit scene.
- `Delete` takes the selected notes off their threads. The scenes stay, and Start, Step and End are worked out again.
- Right-click, or press and hold, opens a menu: "Open" for a single note, and "Remove from thread" or "Remove N notes from their threads", which needs a second click.

## Playing

"Play" plays the score from the first scene, and becomes "Stop". A line moves over the scenes. It stops at the end, with Stop, or when the view is left.

- One scene is one beat. The tempo goes from 60 to 180 beats a minute and starts at 100.
- All threads play at once. The threads take the sound shapes triangle, sine, square and sawtooth in turn.
- "Major" or "Minor" chooses the scale. It starts on Major. The nine heights, from 1 to 5 in halves, are the notes C4 upwards of that scale, in semitones above middle C (261.63 Hz):
  - Major: 0, 2, 4, 5, 7, 9, 11, 12, 14
  - Minor: 0, 2, 3, 5, 7, 8, 10, 12, 14
- A note lasts 0.9 of a beat. The End of a thread lasts two beats and is louder. The square and sawtooth shapes play at half the volume.
- Changes to the tempo or scale count from the next Play.
- Clicking a thread's name above the score mutes it: it fades to 30% and is silent. Clicking again brings it back.

Tempo, scale and muted threads aren't remembered.

A tip says "Drag a note up or down to set its intensity; double-click it to open the scene".

## Checks

- Dragging a note to the top sets 5 and never more.
- With intensities 2 and unset in one scene, its overall energy is 5.
- Leaving the view while it plays makes it silent at once.

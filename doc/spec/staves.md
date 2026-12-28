# Staves

A horizontal graph of how strongly each tag bears on the story, and how that changes over time. The story runs from left to right, scene by scene. It shows where each tag is strong, weak or turned against, and where the whole story rises and falls. It is drawn as music, which is a choice of style and carries no meaning of its own.

[Threads](threads.md) shows where a tag appears and what happens to it. Staves shows how much it matters there.

Each chosen tag is a stave. The tags are chosen as in [Threads](threads.md#the-list-of-tags), and it is the same choice. Each scene with the tag is a note, and the height of a note is the [strength](story-model.md#linking-a-tag-to-a-scene) of the tag there. Zero is a line of its own: what is above it is positive, and what is below it is negative.

This page describes strengths from -5 to 5 in steps of 0.5. The full range is [open](open-questions.md#still-open).

It is marked as an experiment in its help. With no tags that are linked to scenes it says "No tags yet. Tag a scene to see it here."

### Examples

**The themes of Cinderella.** Each theme is a tag, and each changes over time. The numbers are only examples.

| Theme                   | Near the beginning               | Towards the end              | The line                                       |
| ----------------------- | -------------------------------- | ---------------------------- | ---------------------------------------------- |
| Cinderella's loneliness | She is lonely: 5                 | She isn't lonely any more: 0 | Starts high and falls to zero                  |
| Cinderella's kindness   | Her kind nature is penalised: -3 | Her kindness is rewarded: 4  | Starts below zero, crosses it and climbs above |

The reward for her kindness can also be a theme of its own, which rises only towards the end.

**Chekhov's gun,** as a tag:

| Scene                                         | Strength | [Verb](story-model.md#the-verb) | What the line does          |
| --------------------------------------------- | -------- | ------------------------------- | --------------------------- |
| Act One, Scene One: the gun hangs on the wall | 0        | revealed                        | Starts at zero              |
| It is in the room, unremarked                 | 0        |                                 | Runs flat                   |
| Someone takes it down and looks               | 2        | taken down                      | Rises once: foreshadowing   |
| It is back on the wall                        | 0        |                                 | Falls back                  |
| Act Three, Scene Three: it is used            | 5        | fired                           | Peaks, in the pivotal scene |

It plays almost no role at all, until one point of foreshadowing and one point where it is finally fired. A line that stays at zero to the end is a [gun that never fires](story-model.md#a-gun-that-never-fires).

## The score

- Every stave has a heavier line for zero. The five lines of the staff, for 1 to 5, are above it. Below it is room for negative strengths, as deep as the lowest note needs.
- Scenes of the chosen chapters run from left to right in story order, one column of 44 pixels each. Their numbers are at the bottom, with the title on hover. The score scrolls sideways when it is wide.
- Bar lines separate chapters, with the chapter's title above.
- Chosen tags with at least one scene showing each have a stave, in the order of the list in Threads. The icon and name are at the left, the name cut to 22 characters. A line in the tag's colour joins its notes.
- Unplaced scenes are included.

### Notes

| [Place in the thread](threads.md#the-places-in-a-thread) | Looks                     |
| -------------------------------------------------------- | ------------------------- |
| Introduced                                               | Hollow                    |
| Step                                                     | Small and filled          |
| Last seen                                                | Larger, filled and ringed |

Height is the strength: 1 is the bottom line, 5 the top line, and halves are the spaces between. A link whose strength was never set is at 1, on the bottom line. A strength of 0 is a note on the zero line, so that it can be told from a scene without the tag, which has no note. Negative strengths go down from the zero line by the same steps.

The [verb](story-model.md#the-verb) of a link stands in small letters above its note. When there is no room for all of them, those of the tag that is hovered or whose note is selected show, and the others don't.

Hovering a note shows small arrows for up and down, and a pop-up: the scene's title; its chapter and "Scenes" or "Unplaced"; the tag, its place in the thread, its verb and "strength N"; and "Also:" with the scene's other tags.

### Overall energy

A strip at the bottom adds the strengths of all chosen tags in each scene. A negative strength counts by its size, because a theme that is turned against also stirs the story. The highest point fills the strip.

## Changing notes

- Dragging a note up or down by 4 pixels or more sets its strength in steps of 0.5 from -5 to 5. The score follows while dragging, and one Undo reverts it.
- With a note focused, `Up` and `Down` change its strength by 0.5.
- Click selects a note. `Cmd`+click or `Shift`+click adds or removes one. There is no range here. `Escape` or a click on empty space clears the selection.
- Double-click opens the scene in Edit scene.
- `Delete` takes the tags of the selected notes off their scenes. The scenes stay.
- Right-click, or press and hold, opens a menu: "Open" for a single note, and "Untag" or "Untag N scenes", which needs a second click.

## Playing

Whether the graph needs to play as music in the new app is [open](open-questions.md#still-open). Until that is decided, it does.

"Play" plays the score from the first scene, and becomes "Stop". A line moves over the scenes. It stops at the end, with Stop, or when the view is left.

- One scene is one beat. The tempo goes from 60 to 180 beats a minute and starts at 100.
- All staves play at once. They take the sound shapes triangle, sine, square and sawtooth in turn.
- "Major" or "Minor" chooses the scale. It starts on Major. The nine heights, from 1 to 5 in halves, are the notes C4 upwards of that scale, in semitones above middle C (261.63 Hz):
  - Major: 0, 2, 4, 5, 7, 9, 11, 12, 14
  - Minor: 0, 2, 3, 5, 7, 8, 10, 12, 14
- Notes at 0 and below are silent. Below 1, a note at 0.5 sounds like one at 1.
- A note lasts 0.9 of a beat. The last note of a tag lasts two beats and is louder. The square and sawtooth shapes play at half the volume.
- Changes to the tempo or scale count from the next Play.
- Clicking a tag's name above the score mutes it: it fades to 30% and is silent. Clicking again brings it back.

Tempo, scale and muted tags aren't remembered.

A tip says "Drag a note up or down to set its strength; double-click it to open the scene".

## Checks

- Dragging a note to the top sets 5 and never more. Dragging it to the zero line sets 0, and the tag stays on the scene.
- A tag at -3 in the first scene and 4 in the last has a line that crosses zero.
- With two chosen tags in one scene, one at 2 and one never set, its overall energy is 3.
- Leaving the view while it plays makes it silent at once.

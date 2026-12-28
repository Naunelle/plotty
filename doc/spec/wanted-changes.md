# Wanted changes

The other pages describe the app as it is. The owner wants these four things to work differently. How to do them isn't decided, except for what is said here.

## A new design for tags

**Now:** a tag has a name and a type, and is either on a scene or not. Only threads have a strength, which Staves shows.

**Wanted:** a tag also has an icon and a description, and each link to a scene has a strength that can be zero or negative. Staves plots any tags, and the app warns about what is shown and never matters. The design and its open points are on a page of their own, [A new design for tags](tag-design.md).

**Why:** tags are the main way to describe a scene.

## A beat stays where the author puts it

**Now:** the [wheel](wheel.md#where-scenes-go) keeps only the order of the scenes, and spreads them evenly round the ring.

**Wanted:** the author decides where in the circle a beat goes. A story starts with the standard beats, and the author can split them and insert others. After a beat is deleted, the rest needn't line up with the stages in the hub.

**Why:** the wheel stands for the arc of the story, and an author may add the parts of a story in any order.

The [story file](story-file.md) has no field for a place on the ring, so this needs one. Files without it must still open.

## Start and End follow the story

**Now:** the [Start and End](story-model.md#roles) of a thread are worked out only when a scene joins or leaves it. After scenes are moved or deleted, a Start can come after its End.

**Wanted:** they always match the order of the story. Start is the thread's first scene, and End its last.

**Why:** it should be consistent.

## A column for unplaced scenes

**Now:** in [Overview](scenes.md#overview), unplaced scenes are in a part of each chapter's column.

**Wanted:** they have a column of their own.

**Why:** they are the scenes in the outer track of the wheel, which have no place in the story yet.

**One way it has been done,** as an example and not a requirement:

- One "Unplaced" column for all chapters, as the last one. While the view is wide, from 735 pixels until it drops below 685, it stays in sight at the right edge.
- "Jump to..." lists it too.
- In narrow Cards and List, the unplaced scenes are in one block. Its heading is "Unplaced" with "3 scenes", and it shows even when it is empty.

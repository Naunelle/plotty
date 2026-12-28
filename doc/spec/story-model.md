# Story model

What a story is made of, and the rules that hold whichever view changes it. How it is represented is in [Data and Markdown](data-and-markdown.md).

## What a story holds

| Thing       | What it has                                                                                                                                                                                                       |
| ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Story**   | title, [kind of story](#kind-of-story), scenes, chapters, parts, tags, ideas and the links between them, a word goal, notes on the whole book, and the words in the hub of the wheel                              |
| **Chapter** | id, title, an optional colour, notes. Chapters have an order                                                                                                                                                      |
| **Part**    | id, name, its chapters, notes                                                                                                                                                                                     |
| **Scene**   | id, chapter, whether it is placed, title, prompt, summary, text, Jotter notes, passage notes, words, target, colour, stamps, tags, place on the wheel or on the outer track, and a mark for a major turning point |
| **Tag**     | id, name, icon, description, kind, colour, other names, notes                                                                                                                                                     |
| **Idea**    | id, type, words, drawing, place on the board, status, colour, and links to the scenes and tags it became                                                                                                          |

Ids are short, unique and never shown.

"Rich text" below means text with the formatting that [Writing text](writing-text.md) allows.

## A scene's summary and main text

A scene has two pieces of writing, and either can be empty.

- **The summary** is the one that matters most. Once the author knows roughly what happens in the scene, they write a rough précis of it here. Later they can use it to write the novel. It is what the views show, and what the plan takes along.
- **The main text** is optional. An author can write the entire scene in the app, and needn't. This specification often calls it just the text.

A scene without a main text isn't unfinished, and no view or message says so. Only [Count](count.md), which is about words, tells such scenes apart. Both are written in [Edit scene](shared-windows.md#edit-scene).

## Scenes and their order

- A scene is **placed** when it has a place in the story, and **unplaced** when it doesn't have one yet. A writer can make a scene first and keep it unplaced for the time being, in the outer track of the wheel. An unplaced scene still belongs to a chapter.
- The story has one list of all scenes. Views show parts of it.
- **Story order** is used wherever this specification says so. It is: for each chapter in order, that chapter's placed scenes in the order of the list. After all of those come the remaining scenes, in the order of the list.
- Placed scenes whose chapter no longer exists come after the known chapters, under the heading "No chapter". A story made in the app never has any.
- In lists that group scenes by chapter, placed scenes come before unplaced ones within each chapter.

### Moving a scene

- **Before or after another scene:** it takes that scene's chapter and moves next to it in the list. It also takes that scene's placing. A placed scene dropped next to an unplaced one becomes unplaced, and the other way round.
- **To a chapter's end:** it takes that chapter and goes after the chapter's last scene.
- **Becoming placed** clears its place on the outer track.
- Dropping a scene on itself changes nothing.
- **One step earlier or later** (`Cmd`+arrow): the selected placed scenes each swap with the next placed scene in story order, and take that scene's chapter. Several selected scenes move together and keep their order. A scene that would have to pass another selected one, or the end of the story, stays. Unplaced scenes don't move.
- **Up or down inside a group** (arrow buttons on a card): it swaps with its neighbour in the group that is shown.

### Places on the wheel

Each placed scene has a **place** on the circle of the [wheel](wheel.md#where-scenes-go): where it starts, in degrees clockwise from the top, and its width. Places never overlap or cross the top, and going round clockwise gives the story order. The author decides where a scene goes. The rules below follow from that.

- **Deleting or unplacing** a scene leaves its stretch empty. No other scene moves.
- **Reordering** scenes in any view, or chapters, keeps the places on the circle as they are. The scenes take them in the new order.
- **A scene that becomes placed without a chosen place,** such as in Scenes, takes the empty stretch between its neighbours in story order, at most 45° of it, from the start. If there is none, the wedge of the scene before it is split in half, and it takes the second half. If it is the first, it takes the first half of the scene after it.
- **Several at once,** such as the starter scenes of a new chapter or an import, share such a stretch equally, each at most 45° wide.

### Even spread

Deal the scenes, in story order, over eight sections of 45°. With _n_ scenes, each section gets _n_ divided by 8, rounded down, and the first sections get one more each until the remainder is used up. Scenes in one section share it equally.

Example: with 10 scenes, sections 1 and 2 hold two scenes each and the others one.

It is used for the wheels by chapter, and for automatic colours.

### A new scene

It has the title "New Card", the prompt "What change turns the plot?", no colour and nothing else. Where it goes depends on the view.

### Major turning point

A scene can be marked as a major turning point. It then shows "★" with its title. How the author sets the mark is [open](open-questions.md#still-open). In the prototype it could only come from a file. It isn't the same as the Star [stamp](shared-windows.md#stamps).

### Deleting a scene

The scene goes, with its text and notes. Its tags stay in the story, also when no other scene has them.

## Kind of story

Each story has one setting for what kind of story it is, such as a novel, a novella, a short story, a play, or a solo speech for a single performer. The author chooses it in [Story settings](page-frame.md#story-settings). It belongs to the whole story, like the page setup of a document in a word processor, which says whether the page is portrait or landscape.

**The words of the app follow from it.** A play shows "Act" where a novel shows "Chapter", in every view, menu and message. The author doesn't choose the word by itself. Texts quoted in this specification use the words of a novel.

- The setting is saved in the story.
- Changing it never changes the author's scenes, titles or text.
- A story without the setting uses the words of a novel.

**It may also guide how a story is written or imported.** A play is read and written in another way than a novel. The owner sees this as the direction, but what it means in detail isn't decided.

The full list of kinds, what each calls its divisions, and whether a kind suggests a [word goal](count.md), are [open](open-questions.md#still-open).

## Chapters

A chapter and an act are the same concept: a play has acts, and a book has chapters. The app has one such thing, and this specification calls it a chapter. Which word the app shows follows from the [kind of story](#kind-of-story).

- A story always has at least one chapter. The last one can't be deleted.
- A new chapter goes at the end and gets the seven starter scenes.
- Deleting a chapter deletes its scenes, notes and colour, and takes it out of its part. A part with no chapters left goes too, with its notes.
- An empty title shows as "Untitled chapter".

## Parts

- A part is a named group of chapters. A chapter is in one part at most. A part always has at least one chapter.
- Removing a part removes its name and notes. Its chapters and scenes stay.

## Starter scenes

A new chapter gets these scenes, all placed, each with its own prompt:

| Title             | Prompt                                                           |
| ----------------- | ---------------------------------------------------------------- |
| Beginning         | What is the status quo before the story begins?                  |
| Inciting Incident | What event disrupts the status quo and sets the story in motion? |
| Rising Action     | What complications escalate the conflict?                        |
| Climax            | What is the peak confrontation or decision?                      |
| Falling Action    | What are the immediate consequences of the climax?               |
| Resolution        | How does the story settle?                                       |
| Loose Ends        | What threads resolve or remain deliberately open?                |

A starter scene is **untouched** when it still has one of these titles with its own prompt, is placed, and has no summary, text, notes, passage notes, tags, colour, words, target, stamps or major mark. Its chapter doesn't matter. "Clear starter scenes" and the manuscript import remove only untouched ones.

A new story has the title "", one chapter named "Chapter 1", and either the starter scenes or none.

## Threads

A thread is not a thing in the story. It is a [view of a tag over time](threads.md): the scenes that have the tag, in story order, from the one that introduces it to the one where it is last seen. What a thread shows follows from the tags and the order of the scenes, so it is worked out and never saved.

## Tags

Tags are the main way to describe a scene. A tag is one general idea: a thing with a name, which can stand for a person, an object, an emotion, a theme or anything else that the author wants to follow. A character is a tag, and so is a theme. A story can have many themes.

### What a tag has

- **A name.**
- **An icon:** a single Unicode symbol. A tag needn't have one.
- **A description** of what it is or means.
- **A kind.** The obvious ones are Character, Emotion, Scene type, Setup, Payoff, Object and Theme. A theme and a concept are roughly the same thing, so Theme covers both, and there is no kind named Concept. Whether every tag needs one, and whether authors can add their own, is [open](open-questions.md#still-open).
- **A colour** and **other names** (aliases).
- **Notes,** in plain text, for commentary and quotations.

### Linking a tag to a scene

A new tag isn't linked to any scene. A scene can have any number of tags, or none, and is linked to a tag at most once. A **tag link** can have a **passage**, which is the name as it stands in the text, and a rich text **comment**.

Each link has a **strength**, which is 1 until the author changes it:

| Link           | What it says                                                                 | Example                                                                                      |
| -------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **None**       | The tag has nothing to do with the scene                                     |                                                                                              |
| **Above zero** | The tag is at work in the scene. A higher number is stronger                 | "Kindness repaid" where someone kind is rewarded                                             |
| **Zero**       | It is clearly referenced and in view, but plays no part in the narrative yet | A gun on the wall in the first act                                                           |
| **Below zero** | The tag works against itself                                                 | "Kindness repaid" where someone is penalised for their kindness, which may be dramatic irony |

A link means that the tag is present in the story there, which needn't be in person. Someone who is dead or far away [can be present](threads.md#presence-not-life), and strongly.

So zero isn't the same as no link, and every view that shows links must make the difference clear.

### Links that come from notes

When a passage note is given a tag, the scene gets that tag, and the link remembers that a note made it. When the scene's last note with that tag is deleted or given another tag, the scene loses the tag, but only if a note had made the link. A link made any other way stays.

### The verb

A link can have a **verb**, which is an optional label that says what happens to the tag in that scene.

- **Without a verb,** the link simply says that the tag is there. Chekhov's gun can be linked to every scene where the gun is visible.
- **With a verb,** it says what happens. The gun is **revealed** in Act One, Scene One, but only **fired** in Act Three, Scene Three.

The strength says how much the tag matters there, and the verb says what becomes of it. Read along the [thread](threads.md), the verbs tell the tag's own story.

The author types any word or words, such as "revealed" or "taken down". There is no set list. The field suggests verbs that are already used in the story. The app draws no conclusions from a verb.

[Links between ideas](ideas.md#linking-ideas) have optional labels too, but they join different things. That label says how two ideas belong together: the fairy godmother "creates" the glass slippers. A verb says what happens to one tag in one scene: the slippers are "lost". So the two are kept apart, and neither suggests words from the other.

### A gun that never fires

What is shown should matter in the end. This is known as Chekhov's gun. The app **warns** about a tag that stays at zero, which means that its strength is zero in every scene that has it. From the point of view of the narrative that is a sort of bug.

A tag that falls to zero after it has mattered gets no warning. Cinderella's loneliness is strong at the beginning and zero at the end, and that is the point of the story.

A gun that works is introduced passively, perhaps with a reminder on the way, and then pays off in a pivotal scene. [Staves](staves.md#examples) shows what that looks like. A tag that does matter and then disappears from the story is another matter, and gets no warning. [Threads](threads.md#reading-a-timeline) says why.

### Names, merging and deleting

- Names are compared without regard to capitals or spaces at the ends. Two tags can't have the same main name. Adding a tag whose name exists gives the existing tag.
- A new tag takes the next of the six tag colours in [Appearance](appearance.md#tags), going round.
- A tag's **other names** (aliases) are also searched for. Adding one that the tag already has changes nothing. The same alias may belong to two tags, and is then a shared name.
- **Merging** tag A into tag B: A's name and other names become other names of B. Links to A become links to B, with their strengths and verbs, unless the scene already has B, in which case A's link goes. Ideas linked to A are linked to B. Passage notes with A get B. References and decisions that named A name B. B keeps its own colour, description and notes. Then A goes.
- **Deleting** a tag removes its links, takes it off passage notes, which stay, takes it out of every reference, and removes decisions that chose it. A reference set to Assign that has no tags left becomes Ignore.

### References and decisions

A **reference** is a word or phrase, such as "the keeper", that could mean more than one tag, so it is never tagged by guessing. It has a list of possible tags and a mode:

- **Ignore:** do nothing with it. With no possible tags, this is a dismissed word.
- **Review:** the writer decides scene by scene. Each choice is a **decision**: a tag, or Neither.
- **Assign:** it always means the one possible tag.

There is one reference for each word, compared as names are.

### Finding names in text

The text of a scene is searched for all names, other names and references at once:

- Only whole words count. The characters next to a match may not be letters, digits or `_`, in any script.
- Capitals don't matter.
- Where several names could match at the same place, the longest one does. A stretch of text counts once.
- Formatting is ignored.

Each match belongs to one of three groups: a **tag**, when exactly one tag has that name; a **shared name**, when two or more tags have it; or a **reference**, which wins over both. Only the first group is ever tagged automatically.

## Words

- A word is a run of characters without spaces. The count of a text is the number of such runs, ignoring formatting.
- When a scene's text changes and has words, the scene's word count becomes that number. When a text that had words is emptied, the count is cleared. A scene with no text keeps a count that was typed by hand.
- A typed count or target keeps only its digits. No digits means none, which is not the same as zero.
- **Counted scenes** are the placed ones, or all of them when "Include unplaced" is on.

### Goals and targets

With a goal for the book, and a set of counted scenes:

- **Total** is the sum of their words. **Remaining** is the goal minus the total, never less than 0.
- A scene is **written** when its count is above 0.
- A scene's **target** is the one set by hand. Without one, an unwritten scene gets an equal share: remaining, minus the targets set by hand on unwritten scenes, never less than 0, divided by the number of unwritten scenes that have no target. The share is shown rounded.
- A written scene without its own target has none.

## Quarters

The author can give any scene any colour, and colours have no meaning of their own. A placed scene without a colour of its own takes one of four colours in every view, from its place in its chapter. Deal the chapter's placed scenes, in story order, over eight sections, by the [even spread](#even-spread). Sections 1 and 2 give the first colour, 3 and 4 the second, 5 and 6 the third, and 7 and 8 the fourth. The colours are in [Appearance](appearance.md#quarters). So every chapter starts with the first colour, and a scene's colour doesn't depend on which chapters show.

## Undo

- Every change to the story can be undone and redone, whichever view made it. Opening a story and starting over can be undone too.
- Changes made less than 0.7 seconds apart are undone together.
- A new change after Undo clears what could be redone.
- The last 100 steps can be undone.
- Selection, filters, open windows and settings aren't part of the story and aren't undone.

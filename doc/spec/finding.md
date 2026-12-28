# Finding things

All notes, the Jotter, and Find & replace. Each can be opened from any view.

## All notes

"All notes" in the top bar opens a list of every note on the text of every scene: passage notes, and tag notes. Its heading counts them all: "12 notes in 5 scenes".

- **Tabs:** All, Text notes (passage notes without a thread), Thread notes (passage notes with one) and Tag notes.
- **"Search notes":** keeps notes where the words typed are in the note, its passage, the scene's title, the thread or the tag. Capitals don't matter. What was found is marked. The field has the focus when the list opens.
- **Chapter:** "All chapters" or one of them. This is separate from the chapter bar.
- **Order:** "Story order", "By thread" or "By tag". The last two sort by that name, with notes that have none at the end, and keep story order within a name.
- **Tags:** a button for each tag that has a note. Choosing some shows only their notes.

A row shows the scene's title, its chapter and "· unplaced"; the passage, or "Tagged for the whole scene"; the note as plain text; and "Thread: name" or "Tag: name".

Clicking a row closes the list, opens the scene's text with the Notes column, and selects the note. If the scene's chapter isn't showing, every chapter is shown first. From Ideas and from the wheels by chapter, which can't show a scene's text, it goes to the Text view.

With no notes it says "No notes yet. Select text in a scene and use + Add note." When nothing is left it says "No notes match." "Close", `Escape` or a click outside closes the list.

## Jotter

A floating notepad for notes on a scene, a chapter, a part or the whole book. "Jotter" in the bar above the view shows or hides it. Whether it is open is remembered on this device.

### Whose notes it shows

It has four tabs: Scene, Chapter, Part and Book. It chooses one itself:

1. If a scene was clicked, that scene.
2. Otherwise, if the chosen chapters are exactly those of a part, that part.
3. Otherwise, if a single chapter is chosen, that chapter.
4. Otherwise, the whole book.

It follows each click on another scene. Choosing a tab by hand holds until another scene is clicked or other chapters are chosen. With a scene clicked, the Chapter tab is that scene's chapter.

A tab that doesn't apply is off and says why:

| Tab     | When it is off                                |
| ------- | --------------------------------------------- |
| Scene   | "Click a scene first"                         |
| Chapter | "Select a chapter tab or click a scene first" |
| Part    | "Pick a Part in the Parts row first"          |

Below the tabs is the name of the scene, chapter or part, or the story's title or "Whole book". The rest is a [note field](writing-text.md) that says "Jot something down..." and is saved as it is typed.

### The window

It starts at 310 by 330 pixels, near the bottom left. It is dragged by its title. At least 80 pixels of its width and 40 of its height stay on the screen. It can be 240 to 720 pixels wide, and from 180 pixels high to almost the height of the window. "–" collapses it to its title and "+" opens it again. Place, size and whether it is collapsed are remembered on this device.

### Links

Under a scene's Jotter notes on its card, and under passage notes, the web addresses in the text are listed. Each opens in a new tab, without telling the other site where it came from.

- Only `http://` and `https://` count. An address ends at a space, `<`, `>`, a quote, `)` or `]`. `. , ; : ! ?` at its end are left out. Each address is listed once.
- It is shown without `https://` and `www.`, and cut with "…" when longer than 38 characters.

## Find & replace

"Find & replace" in the top bar opens a panel at the bottom of the screen or at its right. A button moves it to the other place, and "Close" or `Escape` closes it. At the bottom it can be 150 pixels high up to three quarters of the window, and starts at 320. At the right it starts at 340 wide. Place and size are remembered on this device. The view stays usable beside it.

It always covers the whole story, whichever chapters show. It has two modes, "Text" and "By tag".

### Text

- **"Find (e.g. a character's name)"** and **"Replace with"**.
- **"Match case"** starts off. **"Whole word"** starts on: the characters beside a match may not be letters, digits or `_`, in any script. What is typed is always taken literally.
- **Places,** all ticked at first, each with the number of matches in it:

| Place                      | What it covers                                                                    |
| -------------------------- | --------------------------------------------------------------------------------- |
| Scene titles               |                                                                                   |
| Scene summaries            |                                                                                   |
| Scene text                 |                                                                                   |
| Jotter                     | The notes of scenes                                                               |
| Notes on text              | Passage notes                                                                     |
| Character & theme names    | The names and old labels described in [Story file format](story-file.md#old-data) |
| Thread names               |                                                                                   |
| Chapter and part titles    |                                                                                   |
| Chapter, part & book notes | The rest of the Jotter                                                            |
| Ideas                      | Their words                                                                       |

The last three are new. The original leaves them out.

Moving through the matches, which are in story order, place by place within a scene, and then the names and everything else:

- "Find next" or `Return` goes to the next match, "‹" or `Shift`+`Return` to the one before. They go round at the ends.
- The match is shown as "Match 3 of 12 · Scene title: The storm", with up to 30 characters on each side. "Open scene" opens it in Edit scene.
- With none it says "No matches".

Replacing:

- **"Replace"** first goes to a match if none is showing. After that, each press changes the match that shows and moves to the next. If the new words would match again, it moves past them.
- **"Replace all (12)"** changes every match in the ticked places, and says "Replaced 12". One Undo reverts them all.
- In formatted text, formatting and the highlights of notes stay. A match must lie within text of the same formatting: a word that is half bold isn't found.
- An empty "Replace with" deletes the matches.
- Changing a scene's text updates its word count.

### Replacing thread names

When thread names are ticked and match, a line explains: "Heads up: renaming a thread changes it everywhere. It keeps its colour, lane and notes. If the new name matches a thread that already exists, the two threads merge and the existing one's colour, lane and notes are kept. Untick Thread names to leave threads alone."

When two threads become one:

- Scenes that were in either are in it once, and Start, Step and End are worked out again.
- The thread that already had the name keeps its colour, also if that was the automatic one, and its notes and resolved mark.
- Passage notes follow.

### By tag

Replaces the names of one tag, such as when a character gets a new name.

1. **"Choose a tag…"** lists every tag with its type.
2. Its name and other names are listed and ticked, with the number of matches for each. Names that another tag also has, or that are references, can't be chosen: "Left alone (shared with another tag or a reference): Ann".
3. **"Replace with"**, and the options "Scene text" (on), "Scene summaries" (off), "Only scenes tagged with it" (off) and "Rename the tag too" (off).
4. **"Replace all (12)"**. One Undo reverts it.

- Names are found as in [Story model](story-model.md#finding-names-in-text): capitals don't matter, only whole words count, and the longest name wins, so that "Miss Quill" isn't changed when only "Quill" is chosen and both are names.
- Tag links whose passage is one of the chosen names take the new name as their passage.
- "Rename the tag too" gives the tag the new name, unless another tag has it. It can be done even if nothing matches in the text.

## Checks

- Finding "Ann" with whole words on doesn't find "Annual" or "Ann_1".
- Finding "a.c" doesn't find "abc".
- Replacing "Mara" with "Mara Quill" one at a time through "Mara met Mara" gives "Mara Quill met Mara Quill" and stops.
- Renaming thread "Debt" to an existing "The debt" gives one thread with every scene of both.

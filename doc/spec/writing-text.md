# Writing text

> **Partly in question.** The editor itself is needed: note fields for summaries and notes, and the page for the optional [main text](story-model.md#a-scenes-summary-and-main-text) in [Edit scene](shared-windows.md#edit-scene). Whether there are passage notes on the text, and a scene text panel beside other views, is [open](open-questions.md#still-open). Ask the owner before building those.

The editor for formatted text, the notes on a scene's text, and the panel that shows a scene's text beside other views.

There are two sizes of the same editor:

- The **page** is for the text of a scene. It has every tool and can hold passages with notes.
- A **note field** is for summaries, Jotter notes and comments. It has B, I, U, the two lists, the text colour and Clear in a small bar of its own. Formatting and pasting work the same. It has no smart quotes, and can't hold passages with notes.

## Tools

| Tool      | What it does                                                                                                                                                      |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **B I U** | Bold, italic, underline. Also `Cmd`+`B`, `I` and `U`. Pressing again takes it off                                                                                 |
| **•**     | Turns the paragraphs into a bulleted list, or back                                                                                                                |
| **1.**    | The same with a numbered list                                                                                                                                     |
| **A**     | Opens the Colours window on Text                                                                                                                                  |
| **▸**     | Shows or hides a strip of six quick colours beside A: Default, Red, Green, Blue, Purple and Grey. Whether it shows is remembered on this device. It starts hidden |
| **Clear** | Takes the formatting off the selected words                                                                                                                       |
| **“”**    | Turns smart quotes on or off. It starts on and is remembered on this device                                                                                       |

- Tools act on the selection and keep it. The page keeps the focus.
- In a list, `Tab` moves an item in and `Shift`+`Tab` moves it out. Elsewhere `Tab` leaves the editor.
- `Cmd`+`Z` in the editor undoes what was written there. The Undo button undoes the last change to the story.
- With words selected, a small label says "N selected", with the number of words.
- The browser's spell checking is on.
- An empty page says "Write or paste this scene's text here...".
- On the page, the first line of each paragraph is indented by 1.5 em, and there is no space between paragraphs. The page looks like ruled paper.

Text is saved to the story as it is typed.

## Smart quotes

When it is on, these change as they are typed, one character at a time. Pasted text doesn't change.

| Typed | Becomes                                                                                          |
| ----- | ------------------------------------------------------------------------------------------------ |
| `"`   | “ at the start of a paragraph, or after a space, `(`, `[`, `{`, a dash, `/`, “ or ‘. Otherwise ” |
| `'`   | ‘ in the same places. Otherwise ’, also as an apostrophe                                         |
| `--`  | — (a long dash)                                                                                  |
| `...` | … (an ellipsis)                                                                                  |

## Pasting

- **Kept:** paragraphs, line breaks, bold, italic, underline, lists, and text colours that can be read.
- **Dropped:** fonts, sizes, highlights, links (their words stay), images, tables (each row becomes a paragraph) and everything else.
- **Headings** become bold paragraphs.
- Word processors often put their formatting in style sheets in the pasted HTML. Those are applied before cleaning, without running or loading anything.
- A text colour is kept only if its lightness is above 45 and below 225 on a scale to 255. Lightness is (299 × red + 587 × green + 114 × blue) / 1000. So black, white and near-white text takes the colour of the page.
- Plain text is pasted as it is.

## Rich text

Summaries, scene texts and all notes can hold only this formatting. It is given here as HTML. The [story file](story-file.md) keeps it in this form.

| Form                                      | Meaning                                                    |
| ----------------------------------------- | ---------------------------------------------------------- |
| `<p>…</p>`                                | a paragraph                                                |
| `<br>`                                    | a line break                                               |
| `<b>`, `<i>`, `<u>`                       | bold, italic, underlined                                   |
| `<ul>`, `<ol>`, `<li>`                    | lists, which can be nested. An item holds lines, not `<p>` |
| `<span style="color:#rrggbb">`            | text colour                                                |
| `<span style="background-color:#rrggbb">` | highlight                                                  |
| `<mark data-n="noteid">`                  | the passage of a note. Only in a scene's text              |

## Cleaning rich text

Everything that comes from a file, from pasting or from the editor itself is reduced to the [forms of rich text](#rich-text) before it is kept or shown. The rules, for any HTML:

1. Parse it without running scripts or loading anything.
2. Remove `script`, `style`, `meta`, `head`, `title` and `link` with what is in them. Remove other unknown elements but keep what is in them. Remove every attribute.
3. `strong` becomes `b` and `em` becomes `i`. A heading becomes a paragraph in bold.
4. Other blocks, such as `div`, `blockquote` and table rows, become paragraphs. A block inside a block doesn't nest: the outer one ends where the inner one begins.
5. Styles become elements: a font weight of 600 or more is bold, and italic, underlined, colour and background colour likewise. The colour of a `font` element counts too.
6. Drop the text colours `#333333` and `#3b3200`, which are the editor's own defaults, and a white highlight.
7. In a list item, paragraphs become lines separated by `<br>`. A list may hold another list.
8. A `mark` is kept only in a scene's text, and only if its id has nothing but letters, digits, `_` and `-`.
9. A no-break space and a line break in the source become ordinary spaces.
10. If no text is left, the result is empty.

Cleaning something that is clean already changes nothing.

Pasting adds three rules: no `mark`, no highlight, and the limit on colours above.

## Notes on the text

A **passage note** belongs to some words in a scene's text. The words are highlighted and carry the note's number.

- Notes are numbered by the place of their passage in the text, from 1. Notes that have lost their passage come last.
- One highlight can lie inside or across another. Deleting a note takes off only its own.
- A note with a tag has the tag's colour, at 30%, with a line below it. Others are pale yellow. The selected one is stronger.

### Adding

"+ Add note" opens a menu:

| Choice          | Description shown                                  | What it does                                                                                           |
| --------------- | -------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Note**        | "A comment on the text"                            | Highlights the selected words and adds an empty note, ready to type in                                 |
| **Tag note**    | "Tag this scene, with an optional comment"         | The same, and opens the box for a tag on the new note. With no words selected, it tags the whole scene |
| **Detect tags** | "Find known tag names in this scene, then confirm" | Looks for the names of all tags in this scene                                                          |

For a note, and for a tag note with a passage, words must be selected within one paragraph. Otherwise a hint shows for 3 seconds: "Highlight some text first" or "Highlight within one paragraph". Each choice opens the Notes column if it is closed.

### The Notes column

"Notes" shows or hides it, with the number of passage notes and tag links as "Notes (3)". Whether it is open is remembered on this device. It starts closed.

At the top are the filters All, Text and Tag. The choice is remembered on this device. With All or Tag there are also buttons for tags. Choosing some shows only their notes, and this is remembered too. "Clear filters" ends it. The highlights of notes that are filtered out don't show.

**A passage note** shows:

- Its number, and "· detached" if the passage is gone.
- "+ Tag", or its tag with its icon, its strength and [verb](story-model.md#the-verb) in this scene, which can be changed, and "×" to take the tag off the note. "+ Tag" opens the box for a tag with this passage. Choosing one tags the scene.
- "×", which deletes the note and its highlight. The words stay. It needs no second click, and Undo brings it back.
- The passage in quotation marks, and a field "Your note...". Web addresses in the note are listed below it, as in the [Jotter](finding.md#links).

What the tag of a note does to the scene is in [Story model](story-model.md#links-that-come-from-notes).

**A tag that no passage note has** shows the tag's icon, name and kind, its strength and verb in this scene, which can be changed, its passage or "Tagged for the whole scene.", with "Edit" or "Add name", a field "Comment on this tag...", and "×" to untag the scene. An empty passage means the whole scene. "Mark selected passage" turns it into a passage note for the selected words, with this tag and its comment.

Clicking a highlight selects its note and scrolls it into view. Clicking a note selects it and scrolls its passage into view.

What an empty column says:

| When                                      | Text                                                                                             |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------ |
| Nothing at all                            | "Highlight a passage in the text and press Add note. Your notes appear here, numbered to match." |
| Text is chosen, and there are other notes | "No text notes on this scene."                                                                   |
| Tag is chosen                             | "No tag notes on this scene."                                                                    |
| Tag is chosen, with tags picked           | "No notes for the chosen tags on this scene."                                                    |

### Notes that lost their passage

When the highlighted words are deleted, the note stays, with "· detached" and "Its highlight was removed. Highlight a passage in the text, then press Re-attach." "Re-attach" gives it the words that are selected, and says "Note attached".

When words inside a highlight are edited, the note keeps the passage as it was when it was made. A passage is found by its highlight, never by its words.

### The box for a tag

"Tag this scene", with the passage and "×" to go without one, and a field "Tag name...".

- Up to 8 tags show that aren't on the scene and whose name or other name contains what is typed. Clicking one links it.
- `Return` links the tag that has exactly that name or other name. If there is none, it makes a new tag. `Escape` cancels.
- For a new name there is also a field "Kind of the new tag (optional)", which suggests the kinds in [Story model](story-model.md#what-a-tag-has) and those in use, and a button "+ New tag “name”".
- With no tags it says "No tags yet. Type a name to make one."

### Detect tags

A box "Tags found in this scene" lists each tag whose names are in the text and that isn't on the scene yet, with what was found, such as "Mara ×4, Miss Quill ×1". All are ticked. "Tag scene with N" links the ticked ones, with the form found most often as the passage.

- A name that belongs to more than one tag is listed as "“Ann” ×2 belongs to more than one tag. Not applied."
- With nothing to add it says "Nothing new found.", or "No tags yet." when the library is empty.

How names are found is in [Story model](story-model.md#finding-names-in-text).

## The scene text panel

A scene's text beside any other view: Scenes, Wheel (not by chapter), Book, Threads, Tags, Count and Staves. "Scene text" in the bar above the view opens and closes it. Whether it is open is remembered on this device.

- It shows the scene last clicked in any view, and stays with it when the view changes. With none it says "Click a scene to write or read its text here."
- It has everything of the page in Text: the colour dot, title and chapter, stamps, words, "+ Add note", Notes and all tools.
- When several scenes are selected in the view, or the window of a tag shows several, it shows them one after another, as in [Text](text.md#several-scenes).
- While the text has the focus, keys act on the text only and never on the scenes selected in the view.

### Where it is

- It stands at the right side of the view or in a drawer along the bottom. A button moves it, for every view that isn't locked.
- **Lock** keeps this view's own side, whatever the others do. Unlocking makes it follow the others again. "Reset layout" in [Set up](page-frame.md#set-up) unlocks every view.
- At the side it starts at half the width of the view, and in the drawer at half its height. Its edge can be dragged. It is at least 340 pixels wide, plus 272 while the Notes column is open, and at least 260 high in the drawer.
- Dragging the edge further, or dragging the panel by its heading, slides it out of the way. Dragging back brings it in, and so does pressing "Scene text" again.
- Side, size, sliding and locks are remembered on this device.
- The panel lies over the view and covers part of it. The view keeps its size underneath, and sliding the panel out of the way shows all of it. Only Cards and List use the room that is left, to choose between [wide and narrow](scenes.md#wide-and-narrow).

### Only the text

`Cmd`+`Shift`+`Return`, or the grip at the left of the heading, brings the panel to the middle and dims the rest. The same key, `Escape` or a click outside goes back.

## Checks

- Cleaning `<div onclick="x()">Hi <strong>there</strong><script>y()</script></div>` gives `<p>Hi <b>there</b></p>`.
- Pasting blue text keeps it blue. Pasting text in `#000000` or `#ffffff` leaves out the colour.
- Typing `"It's late..."` gives “It’s late…”.
- Adding a note before note 1 makes the old one number 2.
- Deleting a note whose highlight has another inside it leaves the inner one whole.
- With a scene of 10,000 words, letters appear without a delay that can be seen.

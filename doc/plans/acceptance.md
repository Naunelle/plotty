# Features and acceptance criteria

| View or panel         | Features | Done    |
| --------------------- | -------- | ------- |
| Page frame            | 18       | 18      |
| Chapter bar           | 10       | 10      |
| Scenes                | 34       | 33      |
| Edit scene            | 6        | 6       |
| Colours               | 8        | 8       |
| Stamps                | 9        | 9       |
| Filters               | 7        | 7       |
| Scene menu            | 5        | 5       |
| Text                  | 14       | 11      |
| Rich text editor      | 9        | 7       |
| Passage notes         | 14       | 14      |
| All notes             | 5        | 4       |
| Jotter                | 8        | 7       |
| Scene text panel      | 6        | 2       |
| Find & replace        | 8        | 8       |
| Scrivener import      | 9        | 9       |
| Wheel                 | 17       | 12      |
| Hub                   | 5        | 0       |
| Threads on the wheel  | 5        | 0       |
| Wheels by chapter     | 4        | 0       |
| Matching on the wheel | 1        | 0       |
| Threads panel         | 12       | 10      |
| Set up                | 9        | 0       |
| Tips                  | 2        | 0       |
| Book                  | 13       | 10      |
| Threads               | 10       | 8       |
| Tags                  | 20       | 20      |
| Count                 | 12       | 11      |
| Staves                | 14       | 6       |
| Ideas                 | 19       | 16      |
| Sketch panel          | 9        | 5       |
| **Total**             | **322**  | **256** |

Every feature of the app, with what it has to do before it counts as finished. How to build a view is in [views.md](views.md), and the order of work is in [progress.md](progress.md).

Everything here comes from reading `prototype/story-shape.html`. Where a criterion differs from the prototype on purpose, it names the decision behind it, such as D-1. The decisions are [at the end](#decisions-for-the-owner).

**Ticking a feature.** Tick it only when every criterion under it has been checked on the live site, and note the version. A note says what failed or wasn't checked.

**Reading a criterion.** Each one is something to do and what then happens. The mark at the end says how it is checked:

- **[hand]**: a person tries it, because it is about look or feel.
- **[browser test]**: an automatic test in `e2e/` covers it.
- **[both]**: an automatic test covers it, and a person tries it too.

"Cmd" means Ctrl on Windows and Linux. "Saved in the story" means it is in the exported `.md` file. "Remembered on this device" means it is a browser preference that never reaches the file.

"Built from" names the parts of the prototype, then the classes, traits and settings. Function names are looked up in the map in [views.md](views.md).

## Shared by every view

These apply to every feature below, and are not repeated there. They include the engineering checks.

- [ ] **ALL-1** Switch between Paper and Neon with the view open: colours and effects change, and nothing moves or changes size. [both]
- [ ] **ALL-2** Change something, then press Undo, then Redo: the change goes, then comes back exactly. [browser test]
- [ ] **ALL-3** Make several changes less than 0.7 seconds apart and press Undo once: they are all undone together. [browser test]
- [ ] **ALL-4** Press Cmd+Z in a text field: only the typing in that field is undone, not the last change to the story. [browser test]
- [ ] **ALL-5** Open a story that uses every feature, change one thing in the view, export and import again: only that one thing is different. [browser test]
- [ ] **ALL-6** Do the same steps here and in the prototype, then export both: the files match, apart from ids and differences written down here. [browser test]
- [ ] **ALL-7** Reload the page after a change: the autosaved copy that is offered contains the change. [browser test]
- [ ] **ALL-8** Use Tab, Return and Escape only: every button and field can be reached and used, and the focus can be seen. [both]
- [ ] **ALL-9** Inspect every control: each has a name that a screen reader can say, including buttons that show only a symbol. [browser test]
- [ ] **ALL-10** Make the window 390 pixels wide: every control can still be reached, and the page itself doesn't scroll sideways. [both]
- [ ] **ALL-11** Use the view from start to finish: the browser console shows no errors. [browser test]
- [ ] **ALL-12** Type letters, Delete, Return or arrow keys in any text field or rich text: only the text changes, never the selected scenes (D-1). [browser test]
- [ ] **ALL-13** Turn on "? Help": the view's explanation appears. Turn it off: it goes. [browser test]
- [ ] **ALL-14** Run all the checks: formatting, lint, types, unit tests, coverage limits, unused code, build and browser tests pass. [browser test]
- [ ] **ALL-15** Open the live site after publishing: the version in the bottom right corner is the one from that build, and the view works there. [hand]

## Page frame

Everything around the views: tabs, the story's title, files, saving, and the looks.

- [x] **FM-1 Switch between views**
  - Click a tab: that view opens, and its tab is marked. [browser test]
  - Open the app: Wheel opens first, as in the original. [browser test]
  - _Built from:_ `PlotTool`; `views.ts`.
  - _Checked:_ 0.1.27.
- [x] **FM-2 Name the story**
  - Type a title: the browser tab shows it, and the exported file is named after it. [browser test]
  - Leave it empty: it says "Untitled plot", and the file is called story-plot.md. [browser test]
  - _Built from:_ `PlotTool`.
  - _Checked:_ 0.1.27.
- [x] **FM-3 Import a story**
  - Import a saved file: its title, chapters and scenes replace the open story, and every chapter shows. [browser test]
  - Import a file with no title: it takes the file's name. [browser test]
  - Import a file from before chapters replaced acts: a message explains what to do, and the open story stays. [browser test]
  - Import, then press Undo: the earlier story comes back. [browser test]
  - _Built from:_ `markdownToCards`, `hasOldActs`; codecs in `src/storage`.
  - _Checked:_ 0.1.27.
- [x] **FM-4 Export a story**
  - Press Export: an .md file downloads. Importing it gives the same story. [browser test]
  - Export again with no changes: it says nothing has changed, and offers "Export anyway". [browser test]
  - _Built from:_ `cardsToMarkdown`; `FileButtons`.
  - _Checked:_ 0.1.27.
- [x] **FM-5 See whether the story is exported**
  - Change something: "Not exported" shows. Export: it says "Exported". [browser test]
  - _Built from:_ `SaveStatus`.
  - _Checked:_ 0.1.27.
- [x] **FM-6 Autosave the story**
  - Change something and wait about a second: the time it was saved shows. [browser test]
  - Save for the first time: a notice explains autosave, and "Got it" hides it for good. [browser test]
  - _Built from:_ `SaveStatus`, `writeAutosave`; `autosaver.ts`.
  - _Checked:_ 0.1.27.
- [x] **FM-7 Restore autosaved work**
  - Reload after a change: the saved copy is offered with its title and time, and Restore opens it. [browser test]
  - Press Dismiss: the offer goes, and the copy is kept. [browser test]
  - _Built from:_ `AutosaveBanner`, `readAutosaves`.
  - _Checked:_ 0.1.27.
- [x] **FM-8 Choose how autosave works**
  - Choose "This tab only": the copy survives a reload, and is gone after closing the tab. [browser test]
  - Choose Off: nothing more is saved, and leaving with changes gives a warning. [browser test]
  - Reload: the choice is remembered on this device. [browser test]
  - _Built from:_ `SaveStatus`; `autosaveModes.ts`.
  - _Checked:_ 0.1.27.
- [x] **FM-9 Delete autosaved copies**
  - Press "Delete autosaved copies": it asks for a second click, then no copy is offered after a reload. [browser test]
  - _Built from:_ `clearAutosaves`.
  - _Checked:_ 0.1.27.
- [x] **FM-10 Undo and redo**
  - Press Undo, then Redo, or Cmd+Z, then Cmd+Shift+Z: the last change goes, then comes back. [browser test]
  - Open a story: both are off until there is something to undo or redo. [browser test]
  - _Built from:_ `PlotTool`; `history.ts`.
  - _Checked:_ 0.1.27.
- [x] **FM-11 Switch between Paper and Neon**
  - Choose Neon, then Paper: colours and effects change, and nothing moves. [both]
  - Reload: the look is remembered on this device. [browser test]
  - _Built from:_ `LOOK`; `looks.ts`, `theme.css`.
  - _Checked:_ 0.1.27.
- [x] **FM-12 Use the full width of the window**
  - Turn off "Full width" in a wide window: the page is at most 1400 pixels wide. The choice is remembered on this device. [browser test]
  - _Built from:_ `toggleFullWidth`; setting `fullwidth`.
  - _Checked:_ 0.1.27.
- [x] **FM-13 Show help**
  - Press "? Help": short explanations show beside the controls. Press it again: they go. [browser test]
  - _Built from:_ `HelpNote`.
  - _Checked:_ 0.1.27.
- [x] **FM-14 Read about the app**
  - Press About: a panel explains the app. Escape closes it. [browser test]
  - _Built from:_ `AboutPanel`; `About`.
  - _Checked:_ 0.1.27.
- [x] **FM-15 Start over**
  - Press Start Over and choose the starter scenes: one chapter with seven scenes opens. [browser test]
  - Choose a blank project: one chapter with no scenes opens. [browser test]
  - Press Cancel: nothing changes. [browser test]
  - _Built from:_ `doStartOver`; `newStory`.
  - _Checked:_ 0.1.27.
- [x] **FM-16 Clear the starter scenes**
  - Press "Clear starter scenes (N)": only starter scenes that nobody has changed go. Undo brings them back. [browser test]
  - Change them all: the button isn't there. [browser test]
  - _Built from:_ `starterCardIds`; `StarterScenes`.
  - _Checked:_ 0.1.27.
- [x] **FM-17 See words against the goal**
  - Look at the right of the view bar: it shows the total, and how much of the goal that is. [browser test]
  - Tick "Include unplaced": unplaced scenes count too. [browser test]
  - _Built from:_ `WordMeter`; `WordBudget`.
  - _Checked:_ 0.1.27.
- [x] **FM-18 See which version is live**
  - Look at the bottom right corner: it shows the version, which goes up with every published build. [both]
  - _Built from:_ new in this app; `VersionLabel`, `src/build/version.ts`.
  - _Checked:_ 0.1.27.

### Chapter bar

Chooses which chapters every view shows, and manages chapters and parts.

- [x] **CH-1 Choose which chapters to see**
  - Click a chapter: only it shows. Click All: every chapter shows. [browser test]
  - Shift+click a second chapter: the whole range shows. Cmd+click: one is added or taken out. [browser test]
  - _Built from:_ `ChapterBar`; `useChapterSelection`.
  - _Checked:_ 0.1.27.
- [x] **CH-2 Add a chapter**
  - Press "+", type a title and press Return: a chapter is added at the end with the starter scenes. Escape cancels. [browser test]
  - _Built from:_ `addChapter`; `ChapterList`.
  - _Checked:_ 0.1.27.
- [x] **CH-3 Rename a chapter**
  - Double-click its tab and type: Return saves the title, and Escape leaves it as it was. [browser test]
  - _Built from:_ `ChapterBar`; `Titled`.
  - _Checked:_ 0.1.27.
- [x] **CH-4 Reorder chapters by dragging**
  - Drag a tab to another place: the chapters take that order in every view. [both]
  - _Built from:_ `ChapterBar`; `ChapterList`, `useTabDrag`.
  - _Checked:_ 0.1.27.
- [x] **CH-5 Delete a chapter**
  - Press × on a tab: a dialog says how many scenes, words, notes and threads it affects. [browser test]
  - Type the chapter's name: only then can it be deleted. An empty chapter needs no typing. [browser test]
  - Delete it, then press Undo: the chapter and its scenes come back. [browser test]
  - Have only one chapter: it can't be deleted. [browser test]
  - _Built from:_ `DeleteChapterDialog`; `ChapterList`.
  - _Checked:_ 0.1.27.
- [x] **CH-6 Download a copy before deleting a chapter**
  - Press "Download a copy of the story first": the file downloads and the dialog says so. [browser test]
  - _Built from:_ `DeleteChapterDialog`.
  - _Checked:_ 0.1.27.
- [x] **CH-7 Make a part**
  - Choose chapters, press "+ Part" and name it: a button for the part appears. [browser test]
  - Choose none, or one that is already in a part: "+ Part" is off and says why. [browser test]
  - _Built from:_ `ChapterBar`; `PartList`.
  - _Checked:_ 0.1.27.
- [x] **CH-8 Show a part**
  - Click a part: its chapters show. Click "Whole book": all of them do. [browser test]
  - _Built from:_ `ChapterBar`; `ChapterGroup`.
  - _Checked:_ 0.1.27.
- [x] **CH-9 Rename a part**
  - Double-click a part and type: Return saves the name, and Escape leaves it as it was. [browser test]
  - _Built from:_ `ChapterBar`; `Named`.
  - _Checked:_ 0.1.27.
- [x] **CH-10 Remove a part**
  - Press × on a part: it goes, and its chapters and scenes stay. If it has a note, it asks first. [browser test]
  - _Built from:_ `ChapterBar`; `PartList`.
  - _Checked:_ 0.1.27.

## Scenes

Arrange and edit every scene: as columns per chapter in Overview, or in full in Detail, as Cards or a List.

- [x] **SC-1 See each chapter as a column**
  - Open Overview: each chapter is a column with its title and number of placed scenes. [browser test]
  - Look at the last column: "Unplaced" has the unplaced scenes of every chapter that shows, each with its chapter's name. [browser test]
  - Scroll the chapters sideways with at least 735 pixels free: "Unplaced" stays in sight. With less, it is the last column of the row. [browser test]
  - Leave a column empty: it says "No cards". [browser test]
  - Add more scenes than fit: that column scrolls on its own. [both]
  - _Built from:_ `FlowchartView`, `FlowchartChapterRow`; `sceneGroups`.
  - _Checked:_ 0.1.27.
- [x] **SC-2 Scroll the columns sideways**
  - Press the Left or Right arrow with nothing being typed: they move by 60 pixels. [browser test]
  - Drag a scene near an edge: the columns scroll that way. [hand]
  - _Built from:_ `FlowchartView`.
  - _Checked:_ 0.1.27.
- [x] **SC-3 Fold and unfold chapters in Overview**
  - Click a chapter's heading: it folds to a narrow strip. Click the strip: it opens. "Unplaced" folds in the same way. [browser test]
  - Press "Collapse all", then "Expand all": every chapter folds, then opens. [browser test]
  - Show only one chapter: it can't be folded. [browser test]
  - _Built from:_ `FlowchartChapterRow`.
  - _Checked:_ 0.1.27.
- [x] **SC-4 Jump to a chapter**
  - Choose a chapter in "Jump to…" or click its small block: it opens and scrolls into view. "Unplaced" is in the list too. [browser test]
  - _Built from:_ `FlowchartView`.
  - _Checked:_ 0.1.27.
- [x] **SC-5 See every scene in full**
  - Choose Detail, then Cards: every scene is a card with all its fields, in story order under its chapter. [browser test]
  - _Built from:_ `SceneView`, `detailGroups`.
  - _Checked:_ 0.1.27.
- [x] **SC-6 See every scene as a list**
  - Choose Detail, then List: every scene is one row with its colour, title and stamps. [browser test]
  - _Built from:_ `SceneListViews`.
  - _Checked:_ 0.1.27.
- [x] **SC-7 See unplaced scenes apart**
  - Make at least 735 pixels free: Detail puts them in a column of their own, with their chapter's name, and each side scrolls by itself. [browser test]
  - Make less than 685 free: they are together in an "Unplaced" block after the last chapter, with their chapter's name. [browser test]
  - _Built from:_ `useDetailGeo`, `DetailUnplaced`.
  - _Checked:_ 0.1.27.
- [x] **SC-8 Show only unplaced scenes**
  - Tick "Show only unplaced" in narrow Cards: placed scenes are hidden. "Clear filters" unticks it. [browser test]
  - _Built from:_ `SceneView`.
  - _Checked:_ 0.1.38.
- [x] **SC-9 Fold chapters in Detail**
  - Click a chapter's heading: its scenes fold away. It stays in view while they scroll. [both]
  - Reload: folded chapters are still folded (D-10). [browser test]
  - _Built from:_ `useDetailFold`, `DetailChapterHead`.
  - _Checked:_ 0.1.38.
- [x] **SC-10 Go from Overview to a scene in full**
  - Double-click a card: Detail opens at that scene, unfolds its chapter and rings it for about 1.5 seconds. [both]
  - _Built from:_ `openSceneInDetail`, `useRevealScene`.
  - _Checked:_ 0.1.27.
- [x] **SC-11 Add a scene**
  - Press "+ New Card" in Cards: an unplaced "New Card" is added at the end of the first chapter showing. [browser test]
  - _Built from:_ `SceneView`; `SceneList`.
  - _Checked:_ 0.1.27.
- [x] **SC-12 Insert a scene between others**
  - Click the "+" between two scenes: a "New Card" appears there, in that chapter and on that side. [browser test]
  - _Built from:_ `FlowInsertDivider`, `InsertDivider`; `SceneList`.
  - _Checked:_ 0.1.27.
- [x] **SC-13 Rename a scene**
  - Type in its title in Overview or on its card: the title changes, and the scene isn't selected. [browser test]
  - _Built from:_ `CardFields`; `Titled`.
  - _Checked:_ 0.1.27.
- [x] **SC-14 Select one scene**
  - Click a scene in Overview or List: only it is selected. [browser test]
  - Press Escape: nothing is selected. [browser test]
  - Click empty space, inside a chapter's column or beside it: nothing is selected (D-14). [browser test]
  - _Built from:_ `nextSelection`; `clickSelection`.
  - _Checked:_ 0.1.38.
- [x] **SC-15 Select several scenes**
  - Cmd+click scenes: each is added or taken out. [browser test]
  - Click one and Shift+click another: every scene between them, in story order, is selected. [browser test]
  - _Built from:_ `nextSelection`; `clickSelection`.
  - _Checked:_ 0.1.27.
- [x] **SC-16 Reorder scenes by dragging**
  - Drag a scene onto the top or bottom half of another: it lands before or after it. [both]
  - _Built from:_ `bookDrop`; `SceneMoves`.
  - _Checked:_ 0.1.27.
- [x] **SC-17 Move a scene to another chapter**
  - Drag it next to a scene there: it joins that chapter. [browser test]
  - Drop it on a folded chapter: it becomes the last placed scene there, and the chapter stays folded. [browser test]
  - _Built from:_ `bookDrop`, `relocateCard`; `SceneMoves`.
  - _Checked:_ 0.1.27.
- [x] **SC-18 Reorder scenes with the keyboard**
  - Press Cmd+Right or Cmd+Left: the selected scenes move one place later or earlier, keep their order and stop at the ends. [browser test]
  - _Built from:_ `moveByOne`; `SceneMoves`.
  - _Checked:_ 0.1.27.
- [x] **SC-19 Reorder scenes with the arrow buttons**
  - Press ↑ or ↓ on a card: it moves one place within its group. They are off at the ends. [browser test]
  - _Built from:_ `CardFields`; `SceneMoves`.
  - _Checked:_ 0.1.27.
- [x] **SC-20 Place a scene**
  - Choose Placed on its card: it joins the placed scenes. [browser test]
  - Drag it among placed scenes, or onto "No placed scenes yet. Drop a scene here.": it is placed there. [browser test]
  - Drag it from "Unplaced" into a chapter's column in Overview: it is placed in that chapter. [browser test]
  - _Built from:_ `ActSelect`, `relocateCard`; `SceneMoves`.
  - _Checked:_ 0.1.27.
- [x] **SC-21 Unplace scenes**
  - Choose Unplaced on a card, or drag a scene to Unplaced: it is unplaced, and keeps its chapter. [browser test]
  - Press U, or choose Unplace in the menu: every selected scene is. [browser test]
  - _Built from:_ `ActSelect`, `relocateCard`; `SceneMoves`.
  - _Checked:_ 0.1.27.
- [x] **SC-22 Delete a scene from its card**
  - Press Delete on a card: it asks for a second click, and gives up after 3 seconds. [browser test]
  - _Built from:_ `DeleteButton`; `SceneList`.
  - _Checked:_ 0.1.27.
- [ ] **SC-23 Delete the selected scenes**
  - Press Delete or Backspace: they go, a message says how many with an Undo button, and Undo puts them back in place (D-2). [browser test]
  - Press either while typing: only text goes (D-1). [browser test]
  - _Built from:_ `FlowchartView`, `SceneListViews`; `SceneList`.
  - _Checked:_ 0.1.27, not done: deleting, Undo and typing work, but no message with an Undo button appears.
- [x] **SC-24 Write a summary**
  - Type on the card: the summary is kept, with its formatting. [browser test]
  - Leave it empty: it shows the scene's own prompt. [browser test]
  - _Built from:_ `RichNoteField`.
  - _Checked:_ 0.1.27.
- [x] **SC-25 Set a scene's word count**
  - Type in Words: only digits count, and an empty box means no count, not zero. [browser test]
  - _Built from:_ `parseWords`.
  - _Checked:_ 0.1.27.
- [x] **SC-26 Add a scene to a thread**
  - Type a name and press "+ Add" or Return: the scene joins it, and the thread is made if it is new (D-6). [browser test]
  - Add several scenes: the first says Start, the last End, and those between say Step. [browser test]
  - Add a thread the scene is in: nothing is added twice (D-6). [browser test]
  - _Built from:_ `TagEditor`; `ThreadBook`.
  - _Checked:_ 0.1.38.
- [x] **SC-27 Take a scene out of a thread**
  - Press × on the thread: the scene leaves it, and Start, Step and End settle again in its other scenes (D-14). [browser test]
  - _Built from:_ `TagEditor`, `settleThreadRoles`; `ThreadBook`.
  - _Checked:_ 0.1.38.
- [x] **SC-28 Tag a scene**
  - Type in "+ tag" and press Return: that tag is linked, or made if there is none. [browser test]
  - _Built from:_ `SceneTagRow`; `TagLibrary`, `TagLinks`.
  - _Checked:_ 0.1.27.
- [x] **SC-29 Untag a scene**
  - Press × on a tag: it leaves this scene only. [browser test]
  - _Built from:_ `SceneTagRow`; `TagLinks`.
  - _Checked:_ 0.1.27.
- [x] **SC-30 Jot notes on a card**
  - Open Jotter on a card and type: the notes are kept, with their formatting. [browser test]
  - _Built from:_ `CardFields`, `RichNoteField`.
  - _Checked:_ 0.1.27.
- [x] **SC-31 Open links in notes**
  - Put a web address in the Jotter: it is listed once below, and opens in a new tab. Only http and https count. [browser test]
  - _Built from:_ `NoteLinks`; `extractLinks`, `linkLabel`.
  - _Checked:_ 0.1.27.
- [x] **SC-32 Read a scene's passage notes**
  - Open "Passage notes (n)" on a card: each note shows with its passage, cut at 60 characters. [browser test]
  - _Built from:_ `CardFields`; `PassageNotes`.
  - _Checked:_ 0.1.27.
- [x] **SC-33 Show only the chosen chapters**
  - Choose a chapter or part: only its scenes show, in all three layouts. [browser test]
  - _Built from:_ `filterByChapter`, `inScope`.
  - _Checked:_ 0.1.27.
- [x] **SC-34 Keep scenes in the story file**
  - Export and import: order, placing and every field come back. [browser test]
  - _Built from:_ scene codecs in `src/storage`.
  - _Checked:_ 0.1.27.

### Edit scene

A floating window with the fields of the scene last clicked, usable beside any view.

- [x] **ES-1 Edit a scene in a window**
  - Press "Edit scene" with none clicked: it says "Click a scene to edit it here. The panel follows the scene you click." [browser test]
  - Click another scene: the window shows that one. [browser test]
  - Change its title, placing, words, summary or threads: the scene changes in the view too. [browser test]
  - _Built from:_ `FloatingScenePanel`, `CardFields`.
  - _Checked:_ 0.1.27.
- [x] **ES-2 Open the editor from a scene**
  - Double-click a row in List, or press Return with one scene selected: its editor opens. With several selected, Return does nothing. [browser test]
  - _Built from:_ `SceneEditorPopup`.
  - _Checked:_ 0.1.27.
- [x] **ES-3 See where the scene belongs**
  - Look at the top: it says Scene or Unplaced with the chapter's number, in the scene's colour. [both]
  - _Built from:_ `FloatingScenePanel`.
  - _Checked:_ 0.1.27.
- [x] **ES-4 Move and resize the window**
  - Drag it: it stays partly on screen. Resize it: it is 320 to 1000 pixels wide and at least 160 high. [both]
  - Reload: its place and size are remembered on this device. [browser test]
  - _Built from:_ `FloatingScenePanel`; setting `scenefloatgeom`.
  - _Checked:_ 0.1.27.
- [x] **ES-5 Bring the window back**
  - Drag it almost off the screen and press "Bring back": all of it shows. [browser test]
  - _Built from:_ `FloatingScenePanel`.
  - _Checked:_ 0.1.27.
- [x] **ES-6 Delete the scene from the window**
  - Press Delete twice: the scene goes and the window closes. [browser test]
  - _Built from:_ `DeleteButton`; `SceneList`.
  - _Checked:_ 0.1.27.

### Colours

One window for colouring scenes, chapters, text and highlights.

- [x] **CP-1 Colour a scene**
  - Press the dot on a scene, or click a scene with the window open: it says which scene it recolours. [browser test]
  - Choose a colour: the scene changes in every view. [browser test]
  - _Built from:_ `ColourWindow`, `ColorDot`; `SceneColours`.
  - _Checked:_ 0.1.27.
- [x] **CP-2 Go back to the automatic colour**
  - Choose the same colour again, or "Automatic colour": the scene shows its quarter of the wheel, or grey if unplaced. [browser test]
  - _Built from:_ `resolveColor`; `SceneColours`.
  - _Checked:_ 0.1.27.
- [x] **CP-3 Colour several scenes at once**
  - Select several scenes and choose a colour: all of them change, and one Undo reverts them. [browser test]
  - _Built from:_ `ColourWindow`; `SceneColours`.
  - _Checked:_ 0.1.38.
- [x] **CP-4 Colour a chapter**
  - Choose Chapter and a colour: the chosen chapters' tabs and headings take it. "No colour" clears it. [browser test]
  - _Built from:_ `ColourWindow`; `ChapterList`.
  - _Checked:_ 0.1.27.
- [x] **CP-5 Colour selected text**
  - Select words in a rich text field: the window switches to Text, and the words take the colour you choose. [browser test]
  - Click a scene: it switches back to Scene. [browser test]
  - _Built from:_ `ColourWindow`; `src/editor`.
  - _Checked:_ 0.1.27.
- [x] **CP-6 Highlight selected text**
  - Choose Highlight and a colour: the words are highlighted. "No highlight" takes it off. [browser test]
  - _Built from:_ `ColourWindow`; `src/editor`.
  - _Checked:_ 0.1.27.
- [x] **CP-7 Move the window**
  - Drag it by its title: it stays on screen. Whether it is open, and where, is remembered on this device. [browser test]
  - _Built from:_ `ColourWindow`; settings `palettefloat`, `palettefloatpos`.
  - _Checked:_ 0.1.27.
- [x] **CP-8 Keep colours in the story file**
  - Export and import: scene, chapter and text colours come back. [browser test]
  - _Built from:_ codecs for `ChapterColors` and scenes.
  - _Checked:_ 0.1.27.

### Stamps

Small marks for scenes: Question "?", Fix "!", Keep "✓", Star "★", Rewrite "↻" and Text "Aa", with the writer's own words.

- [x] **ST-1 Put stamps on scenes by clicking**
  - Pick a stamp and click scenes: each gets it. Click one again: it comes off. [browser test]
  - Click the picked stamp, or press Escape: clicking a scene selects it as usual. [browser test]
  - _Built from:_ `StickerTray`; `Stickered`.
  - _Checked:_ 0.1.27.
- [x] **ST-2 Add a stamp from a scene's card**
  - Press "+ Stamp" and choose one: it is added, or taken off if it was there. [browser test]
  - _Built from:_ `StickerAdd`; `Stickered`.
  - _Checked:_ 0.1.27.
- [x] **ST-3 Stamp several scenes from the menu**
  - Right-click selected scenes in List: the menu adds or removes each kind for all of them. [browser test]
  - _Built from:_ `SceneListViews`; `Stickered`.
  - _Checked:_ 0.1.27.
- [x] **ST-4 Stamp with your own words**
  - Type words for "Aa" and place it: the scene shows the words. [browser test]
  - _Built from:_ `StickerTray`, `StickerAdd`; `Stickered`.
  - _Checked:_ 0.1.27.
- [x] **ST-5 Remove a stamp**
  - Double-click a stamp with none picked: it comes off. [browser test]
  - _Built from:_ `StickerBadges`; `Stickered`.
  - _Checked:_ 0.1.27.
- [x] **ST-6 Find scenes by stamp**
  - Choose one under "Dim scenes without": the other scenes fade. "No dimming" stops it. [browser test]
  - _Built from:_ `StickerTray`; `useFilters`.
  - _Checked:_ 0.1.27.
- [x] **ST-7 Remove every stamp**
  - Press "Clear stamps": it asks, and gives up after 6 seconds. "Yes, remove all" removes them, and Undo brings them back. [browser test]
  - Have no stamps: the button is off. [browser test]
  - _Built from:_ `StickerTray`; `Stickered`.
  - _Checked:_ 0.1.27.
- [x] **ST-8 Move the Stamps window**
  - Drag it by its title: it stays on screen, and its place is remembered on this device. [browser test]
  - _Built from:_ `StickerTray`; setting `stampfloatpos`.
  - _Checked:_ 0.1.27.
- [x] **ST-9 Keep stamps in the story file**
  - Export and import: stamps and their words come back. [browser test]
  - _Built from:_ `stickersToMd`, `stickersFromMd`.
  - _Checked:_ 0.1.27.

### Filters

Fade the scenes that don't match, to find the ones that do.

- [x] **TF-1 Filter by tag**
  - Click a tag: scenes without it fade to 30%, and it says "n of m shown, others dimmed". Click it again: the filter ends. [browser test]
  - Choose a chapter while filtering: both numbers count only that chapter. [browser test]
  - _Built from:_ `TagFilterBar`; `useFilters`.
  - _Checked:_ 0.1.27.
- [x] **TF-2 Filter by tag and stamp together**
  - Choose both: only scenes with both stay bright. [browser test]
  - _Built from:_ `useFilters`.
  - _Checked:_ 0.1.27.
- [x] **TF-3 See that a filter is on in other views**
  - Filter, then open another view: a line says so, with a button to clear it. [browser test]
  - _Built from:_ `TagFilterNote`.
  - _Checked:_ 0.1.38.
- [x] **TF-4 Add a tag from the filter row**
  - Type in "Add tag…" and press Return: the tag is made. A name that exists isn't made twice. [browser test]
  - _Built from:_ `TagFilterBar`; `TagLibrary`.
  - _Checked:_ 0.1.27.
- [x] **TF-5 Delete a tag from the filter row**
  - Press × on an unused tag: it goes at once. On a used one it asks "delete?" for 3 seconds. [browser test]
  - _Built from:_ `TagFilterBar`; `TagLibrary`.
  - _Checked:_ 0.1.27.
- [x] **TF-6 Show tags of one type**
  - Have tags of more than one type: a menu narrows the row, with "(no type)" for the rest. [browser test]
  - _Built from:_ `TagFilterBar`.
  - _Checked:_ 0.1.27.
- [x] **TF-7 Clear every filter**
  - Filter by tag and stamp, then press "Clear filters": nothing is faded, and the chosen chapter stays. [browser test]
  - _Built from:_ `ss-clear-filters`; `useFilters`.
  - _Checked:_ 0.1.27.

### Scene menu

The menu from a right-click on scenes, or from pressing and holding on a touch screen.

- [x] **CM-1 Open the menu with a mouse**
  - Right-click a scene that isn't selected: it is selected, and the menu opens beside the pointer, fully on screen. [browser test]
  - Press Escape, click elsewhere or scroll: it closes and nothing changes. [browser test]
  - _Built from:_ `ContextMenu`.
  - _Checked:_ 0.1.27.
- [x] **CM-2 Open the menu by touch**
  - Press and hold a scene for about half a second: the menu opens. Moving more than 8 pixels first cancels it. [both]
  - _Built from:_ `longPress`; `onLongPress`.
  - _Checked:_ 0.1.27.
- [x] **CM-3 Open a scene from the menu**
  - Choose Open: the scene's editor opens. With several selected it isn't offered. [browser test]
  - _Built from:_ `ContextMenu`.
  - _Checked:_ 0.1.27.
- [x] **CM-4 Unplace scenes from the menu**
  - Choose Unplace: every selected scene is unplaced. It isn't offered when all of them are already. [browser test]
  - _Built from:_ `ContextMenu`; `SceneList`.
  - _Checked:_ 0.1.27.
- [x] **CM-5 Delete scenes from the menu**
  - Choose Delete: it says "Click again to confirm", and only the second click deletes. [browser test]
  - _Built from:_ `ContextMenu`; `SceneList`.
  - _Checked:_ 0.1.27.

## Text

Write the story itself, with every scene listed beside a page for its text.

- [x] **TX-1 List every scene beside the page**
  - Open Text: scenes are listed on the left in story order under their chapters, and the first one's text is open. [browser test]
  - Look at a row: it shows the title, words, stamps, and "unplaced" where that applies. [browser test]
  - _Built from:_ `TextView`; `SceneOrder`, `sceneGroups`.
  - _Checked:_ 0.1.49.
- [x] **TX-2 Open a scene to write**
  - Click a scene in the list: its text opens on the page. [browser test]
  - Type on the page, then open another view: the same words are there. [browser test]
  - _Built from:_ `TextView`, `RichDraftEditor`; `Drafted`.
  - _Checked:_ 0.1.49.
- [x] **TX-3 Open several scenes together**
  - Cmd+click or Shift+click more scenes: their texts show one after another in story order, and each can be edited. [browser test]
  - With several open, add a tag note or detect tags: it works as it does with one (D-14). [browser test]
  - _Built from:_ `MultiSceneBody`, `useSceneNotes`; `clickSelection`.
  - _Checked:_ 0.1.49.
- [x] **TX-4 Rename a scene from the list**
  - Edit the open scene's title in the list: it changes in every view. [browser test]
  - _Built from:_ `TextView`; `Titled`.
  - _Checked:_ 0.1.49.
- [x] **TX-5 Add a scene from the list**
  - Press "+ Add scene" under a chapter: a scene is added at its end, selected and ready to write. [browser test]
  - Add one after a placed scene: it is placed. After an unplaced one: it is unplaced. [browser test]
  - Open Text with no scenes: it says "No scenes yet." and offers "+ Add scene". [browser test]
  - _Built from:_ `TextView`; `SceneList`.
  - _Checked:_ 0.1.49.
- [ ] **TX-6 Reorder scenes in the list by dragging**
  - Drag a scene onto the top or bottom half of another: it goes before or after it. [both]
  - _Built from:_ `bookDrop`; `SceneMoves`.
  - _Checked:_ 0.1.49, by the browser tests. Not tried by hand yet.
- [x] **TX-7 Move a scene to another chapter from the list**
  - Drag a scene next to one in another chapter: it joins that chapter. [browser test]
  - Drag a placed scene next to an unplaced one: it becomes unplaced, as in the prototype. [browser test]
  - _Built from:_ `bookDrop`; `SceneMoves`.
  - _Checked:_ 0.1.49.
- [x] **TX-8 Open a scene's details from the list**
  - Double-click a scene: its editor opens. [browser test]
  - _Built from:_ `SceneEditorPopup`.
  - _Checked:_ 0.1.49.
- [x] **TX-9 Fold chapters in the list**
  - Click a chapter's heading: its scenes fold away, and the heading shows how many there are. [browser test]
  - Press "Fold all", then "Unfold all": every chapter folds, then opens. [browser test]
  - Reload: folded chapters are still folded. That is remembered on this device. [browser test]
  - _Built from:_ `TextView`; setting `textfold`.
  - _Checked:_ 0.1.49.
- [ ] **TX-10 Change the width of the list**
  - Drag its edge: it stays between 180 and 800 pixels, and starts at 300. [both]
  - Reload: the width is remembered on this device. [browser test]
  - _Built from:_ `TextView`; setting `textcolw`.
  - _Checked:_ 0.1.49, by the browser tests. Not tried by hand yet.
- [x] **TX-11 See word counts while writing**
  - Type in a scene: its count, the total and the word meter change as you type. [browser test]
  - Empty a scene's text: its count clears. [browser test]
  - Choose a chapter: the total counts only that chapter. [browser test]
  - _Built from:_ `withDraft`, `draftWords`; `Drafted`.
  - _Checked:_ 0.1.49.
- [x] **TX-12 Show only the chosen chapters**
  - Choose a chapter or part in the chapter bar: only its scenes are listed. [browser test]
  - _Built from:_ `filterByChapter`.
  - _Checked:_ 0.1.49.
- [ ] **TX-13 Fade scenes that a filter leaves out**
  - Filter by a tag or stamp: scenes without it fade to 30% in the list, and can still be opened. [both]
  - _Built from:_ `TagFilterNote`; `useFilters`.
  - _Checked:_ 0.1.49, by the browser tests. Not tried by hand yet.
- [x] **TX-14 Paste in text for scenes by title**
  - Paste text with "# Title" headings into "Import text": it says how many headings match a scene before anything changes. Capitals and extra spaces don't matter. [browser test]
  - Apply it: matched scenes get the new text, and headings without a match are listed and left out. [browser test]
  - Press Undo once: every scene has its old text back. [browser test]
  - _Built from:_ `parseDraftSections`; `ManuscriptImport`.
  - _Checked:_ 0.1.49.

### Rich text editor

The page itself. The small fields for summaries and notes share its tools.

- [x] **ED-1 Make text bold, italic or underlined**
  - Select words and use B, I or U, or Cmd+B, Cmd+I or Cmd+U: they change, and again changes them back. [browser test]
  - _Built from:_ `RichDraftEditor`, `RichNoteField`; `src/editor`.
  - _Checked:_ 0.1.49.
- [x] **ED-2 Make bulleted and numbered lists**
  - Press the bullet or number button: the paragraphs become a list. [browser test]
  - Press Tab or Shift+Tab in a list: the item moves in or out. Elsewhere, Tab leaves the editor. [browser test]
  - _Built from:_ `RichDraftEditor`.
  - _Checked:_ 0.1.49.
- [x] **ED-3 Colour text**
  - Press "A": the Colours window opens on Text. [browser test]
  - Open the strip beside it: Default, Red, Green, Blue, Purple and Grey are one click away. Whether it is open is remembered on this device. [browser test]
  - _Built from:_ `TextColourButton`; setting `colourstrip`.
  - _Checked:_ 0.1.49.
- [x] **ED-4 Clear formatting**
  - Select words and press Clear: the formatting goes and the words stay. [browser test]
  - _Built from:_ `RichDraftEditor`.
  - _Checked:_ 0.1.49.
- [x] **ED-5 Turn smart quotes on or off**
  - Type quotes, two hyphens and three dots with it on: they become curly quotes, a long dash and an ellipsis. Off, they stay as typed. [browser test]
  - Open the app for the first time: it is on. The choice is remembered on this device. [browser test]
  - _Built from:_ `RichDraftEditor`; setting `smartquotes`.
  - _Checked:_ 0.1.49.
- [ ] **ED-6 Paste from other programs**
  - Paste from a word processor or web page: bold, italics, underline, lists and readable colours stay. Fonts, sizes and highlights don't. [both]
  - Paste a heading: it becomes a bold paragraph. [browser test]
  - Paste or import harmful HTML: nothing in it runs. [browser test]
  - _Built from:_ `pasteHtml`, `sanitizeDraftHtml`, with named sets of rules in place of its options.
  - _Checked:_ 0.1.49, by the browser tests. Not tried by hand yet.
- [x] **ED-7 Count selected words**
  - Select some words: "N selected" shows how many. [browser test]
  - _Built from:_ `RichDraftEditor`; `draftWords`.
  - _Checked:_ 0.1.49.
- [ ] **ED-8 Write comfortably**
  - Open an empty scene: it says "Write or paste this scene's text here...". [browser test]
  - Write several paragraphs: each has its first line indented. [hand]
  - Type in a scene of 10,000 words: letters appear without delay. [hand]
  - _Built from:_ `RichDraftEditor`.
  - _Checked:_ 0.1.49, the hint in an empty scene. Not tried by hand yet: the indents, and typing in a scene of 10,000 words.
- [x] **ED-9 Keep formatting in the story file**
  - Use every kind of formatting, export and import: the text comes back the same. [browser test]
  - _Built from:_ `draftToHtml`, `sanitizeDraftHtml`.
  - _Checked:_ 0.1.49.

### Passage notes

Numbered notes on highlighted words, which can also link the scene to a thread or tag.

- [x] **PN-1 Add a note to a passage**
  - Select words and choose "+ Add note", then Note: they are highlighted with a number, the Notes column opens and the note is ready to type in. [browser test]
  - Choose it with nothing selected, or across two paragraphs: a hint says "Highlight some text first" or "Highlight within one paragraph". [browser test]
  - Add a note before an earlier one: numbers follow the order in the text. [browser test]
  - _Built from:_ `AddNoteMenu`, `useSceneNotes`; `PassageNotes`.
  - _Checked:_ 0.1.49.
- [x] **PN-2 Show or hide the Notes column**
  - Press Notes: the column opens or closes, and shows how many notes there are. It is remembered on this device. [browser test]
  - _Built from:_ `CritiqueMargin`; setting `critiqueopen`.
  - _Checked:_ 0.1.49.
- [x] **PN-3 Go between a note and its passage**
  - Click a highlight: its note scrolls into view. Click a note: its highlight does. [browser test]
  - _Built from:_ `CritiqueMargin`.
  - _Checked:_ 0.1.49.
- [x] **PN-4 Edit a note**
  - Type in a note: the words are kept, and Undo works. [browser test]
  - _Built from:_ `CritiqueMargin`; `PassageNotes`.
  - _Checked:_ 0.1.49.
- [x] **PN-5 Delete a note**
  - Press ×: the note and its highlight go and the words stay. Undo brings both back. [browser test]
  - _Built from:_ `useSceneNotes`; `PassageNotes`.
  - _Checked:_ 0.1.49.
- [x] **PN-6 Link a passage to a thread**
  - Choose Thread note: the scene joins the thread, and the highlight takes the thread's colour. [browser test]
  - Delete the thread's last note in the scene: the scene leaves the thread, if a note had linked it. [browser test]
  - _Built from:_ `useSceneNotes`; `ThreadBook`, `PassageNotes`.
  - _Checked:_ 0.1.49.
- [x] **PN-7 Mark the passage for a thread that is already linked**
  - Open Notes on a scene linked elsewhere: it says "No passage marked yet." Select words and press "Mark selected passage": they are highlighted for that thread. [browser test]
  - _Built from:_ `CritiqueMargin`; `ThreadBook`.
  - _Checked:_ 0.1.49.
- [x] **PN-8 Tag a passage**
  - Choose Tag note and type part of a tag or one of its other names: up to 8 matches show. [browser test]
  - Press Return: an exact match is used, or a new tag is made. Escape cancels. [browser test]
  - _Built from:_ `TagComposer`, `TagNoteCard`; `TagLinks`, `TagLibrary`.
  - _Checked:_ 0.1.49.
- [x] **PN-9 Comment on a tag note**
  - Add a comment to a tag note, export and import: it is saved in the story. [browser test]
  - _Built from:_ `TagNoteCard`; `TagLinks`.
  - _Checked:_ 0.1.49.
- [x] **PN-10 Detect tags in a scene**
  - Choose Detect tags: known names in the text are listed and ticked, and "Tag scene with N" links them. [browser test]
  - Use a name shared by two tags: it says so and isn't applied. [browser test]
  - Find nothing: it says "Nothing new found." [browser test]
  - _Built from:_ `DetectPanel`; `TagSearch`.
  - _Checked:_ 0.1.49.
- [x] **PN-11 Re-attach a note that lost its passage**
  - Delete the highlighted words: the note stays and says it is detached. [browser test]
  - Select other words and press "Re-attach": the note belongs to them. [browser test]
  - _Built from:_ `CritiqueMargin`; `PassageNotes`.
  - _Checked:_ 0.1.49.
- [x] **PN-12 Filter notes by kind**
  - Choose Text, Thread or Tag: only that kind shows. The choice is remembered on this device. [browser test]
  - _Built from:_ `useNotesFilter`; setting `notesfilter`.
  - _Checked:_ 0.1.49.
- [x] **PN-13 Filter notes by tag**
  - Choose a tag above the notes: only its notes show. "Clear filters" ends it. [browser test]
  - _Built from:_ `useNotesFilter`, `NoteTagsProvider`; setting `notetags`.
  - _Checked:_ 0.1.49.
- [x] **PN-14 Keep notes in the story file**
  - Export and import: notes, their passages, threads and tags all come back. [browser test]
  - _Built from:_ `PassageNotes`.
  - _Checked:_ 0.1.49.

### All notes

Every note in the story in one list, opened from the top bar of any view.

- [x] **AN-1 List every note**
  - Press "All notes": every note is listed, with "N notes in M scenes". [browser test]
  - Open it with no notes: it says how to add one. [browser test]
  - Press Escape, Close or click outside: it closes. [browser test]
  - _Built from:_ `AllNotesPopup`; `PassageNotes`.
  - _Checked:_ 0.1.49.
- [x] **AN-2 Search notes**
  - Type in the search box: notes match by their text, passage, scene, thread or tag, and the match is marked. [browser test]
  - Match nothing: it says "No notes match." [browser test]
  - _Built from:_ `AllNotesPopup`.
  - _Checked:_ 0.1.49.
- [x] **AN-3 Narrow the list by kind, chapter or tag**
  - Use the tabs, the chapter menu and the tags: only matching notes stay. [browser test]
  - _Built from:_ `AllNotesPopup`.
  - _Checked:_ 0.1.49.
- [x] **AN-4 Change the order of the list**
  - Choose By thread or By tag: notes are grouped that way. Story goes back. [browser test]
  - _Built from:_ `AllNotesPopup`.
  - _Checked:_ 0.1.49.
- [ ] **AN-5 Go from the list to a note**
  - Click a note: the list closes, its scene's text opens and the note is selected. [browser test]
  - Do it from Ideas, or from Wheel by chapter: Text opens. [browser test]
  - _Built from:_ `openNoteFromList` in `PlotTool`.
  - _Checked:_ 0.1.49, from Scenes and Ideas. Wheel by chapter isn't built yet.

### Jotter

A floating notepad with separate notes for the scene, chapter, part and whole book.

- [x] **JO-1 Jot notes on a scene**
  - Press Jotter and click a scene: the Scene tab shows its notes. Clicking another scene follows it. [browser test]
  - _Built from:_ `ScratchPad`; `Scene`.
  - _Checked:_ 0.1.49.
- [x] **JO-2 Jot notes on a chapter**
  - Click no scene and choose one chapter: the Jotter opens on Chapter, and what you write belongs to it. [browser test]
  - _Built from:_ `ScratchPad`; `ChapterList`.
  - _Checked:_ 0.1.49.
- [x] **JO-3 Jot notes on a part**
  - Choose exactly the chapters of a part: it opens on Part, and what you write belongs to it. [browser test]
  - _Built from:_ `ScratchPad`; `PartList`.
  - _Checked:_ 0.1.49.
- [x] **JO-4 Jot notes on the whole book**
  - Click no scene and choose All: it opens on Book. [browser test]
  - _Built from:_ `ScratchPad`.
  - _Checked:_ 0.1.49.
- [x] **JO-5 Choose which notes to see**
  - Choose another tab: it stays until you pick another scene or chapter. [browser test]
  - Look at a tab that doesn't apply: it is off, and says why. [browser test]
  - _Built from:_ `ScratchPad`.
  - _Checked:_ 0.1.49.
- [ ] **JO-6 Move, resize and collapse the Jotter**
  - Drag and resize it: it stays partly on screen, 240 to 720 pixels wide and at least 180 high. [both]
  - Collapse it: only its title strip shows. [browser test]
  - Reload: its place and size are remembered on this device. [browser test]
  - _Built from:_ `ScratchPad`, on the shared window hooks; setting `scratchpadgeom`.
  - _Checked:_ 0.1.49, by the browser tests. Not tried by hand yet.
- [x] **JO-7 Bring floating windows to the front**
  - Click a window that is behind another: it comes to the front. [browser test]
  - Drag the Jotter almost off the screen and press "Bring back": all of it shows. [browser test]
  - _Built from:_ `FLOAT_Z`, replaced by the workspace.
  - _Checked:_ 0.1.49.
- [x] **JO-8 Keep Jotter notes in the story file**
  - Write on all four tabs, export and import: all four come back. [browser test]
  - _Built from:_ codecs for notes, `ChapterNotes`, `PartNotes`, `BookNotes`.
  - _Checked:_ 0.1.49.

### Scene text panel

A scene's text beside any other view. Not in Text, which has its own page, nor in Ideas.

- [ ] **SP-1 Read and write a scene's text beside a view**
  - Press "Scene text" in Scenes, Wheel, Book, Threads, Tags, Count or Staves and click a scene: its text opens and can be edited. [browser test]
  - Open it with none clicked: it says "Click a scene to write or read its text here." [browser test]
  - Press Delete while writing with scenes selected in the view: only text is deleted (D-1). [browser test]
  - _Built from:_ `SharedSceneText`, `SceneTextPanel`, `TextFrame`; `Drafted`.
  - _Checked:_ 0.1.49, in Scenes. Not checked in the other views, which are still being built.
- [x] **SP-2 Read several scenes in a row**
  - Select several scenes: it says "N scenes selected" and shows every text in story order, with the total words. [browser test]
  - _Built from:_ `MultiSceneBody`.
  - _Checked:_ 0.1.49.
- [x] **SP-3 Add notes and stamps from the panel**
  - Use "+ Add note", Notes and the stamps there: they work as in Text. [browser test]
  - _Built from:_ `useSceneNotes`, `StickerAdd`; `PassageNotes`, `Stickered`.
  - _Checked:_ 0.1.49.
- [ ] **SP-4 Show the panel at the side or as a drawer**
  - Switch between side panel and lower drawer: the view makes room for it. [both]
  - Lock this view's choice and change it elsewhere: this view keeps its own. [browser test]
  - _Built from:_ `usePanelMode`, `TextLayoutMenu`; setting `panelmode`.
  - _Checked:_ 0.1.49, by the browser tests. Not tried by hand yet.
- [ ] **SP-5 Resize or slide away the panel**
  - Drag its edge: it resizes, at least 340 pixels wide, plus 272 with Notes open. Dragging on slides it out. [both]
  - Reload: whether it is open, and its size, are remembered on this device. [browser test]
  - _Built from:_ `TextFrame`; settings `chapterstext`, `textlayout`, `wheeltextopen`.
  - _Checked:_ 0.1.49, by the browser tests. Not tried by hand yet.
- [ ] **SP-6 Write without distractions**
  - Press Cmd+Shift+Return: only the page is bright. Escape or a click outside goes back. [both]
  - _Built from:_ `SharedSceneText`.
  - _Checked:_ 0.1.49, by the browser tests. Not tried by hand yet.

### Find & replace

Search the whole story, and change words or tagged names everywhere.

- [x] **FR-1 Find words in the story**
  - Type a word: the number of matches shows for each place. [browser test]
  - Press Return and Shift+Return: it goes to the next and previous match, and round again at the ends. [browser test]
  - Search for something that isn't there: it says "No matches". [browser test]
  - _Built from:_ `FindReplacePanel`; `wholeWords`.
  - _Checked:_ 0.1.49.
- [x] **FR-2 Choose how words match**
  - Open it: Match case is off and Whole word is on. Changing either changes the matches. [browser test]
  - _Built from:_ `FindReplacePanel`; `wholeWords`.
  - _Checked:_ 0.1.49.
- [x] **FR-3 Choose where to search**
  - Untick a place: its matches are left out, and Replace all leaves it alone. [browser test]
  - Search for a word that is only in a chapter's title, a chapter, part or book note, or an idea: it is found (D-5). [browser test]
  - _Built from:_ `FindReplacePanel`, with each place as one entry in a list.
  - _Checked:_ 0.1.49.
- [x] **FR-4 Replace one match at a time**
  - Press Replace: the first press finds a match, and each later press changes it and moves on. [browser test]
  - Replace inside formatted text: formatting and note highlights stay. [browser test]
  - _Built from:_ `FindReplacePanel`; `mapDraftText`.
  - _Checked:_ 0.1.49.
- [x] **FR-5 Replace every match**
  - Press "Replace all (N)": it says "Replaced N", and one Undo reverts them all. [browser test]
  - Change a thread's name to one that exists: the two threads become one. [browser test]
  - _Built from:_ `FindReplacePanel`; `ThreadBook`.
  - _Checked:_ 0.1.49.
- [x] **FR-6 Replace the names of a tag**
  - Choose "By tag", a tag and some of its names, and replace: only those names change. [browser test]
  - Use a name shared with another tag: it is left alone. [browser test]
  - _Built from:_ `TagReplaceBody`; `TagReplacement`.
  - _Checked:_ 0.1.49.
- [x] **FR-7 Open the scene of a match**
  - Press "Open scene": that scene's editor opens. [browser test]
  - _Built from:_ `FindReplacePanel`.
  - _Checked:_ 0.1.49.
- [x] **FR-8 Dock the panel at the right or bottom**
  - Move it to the bottom, resize it and reload: its height is remembered on this device. Escape closes it. [browser test]
  - _Built from:_ `PanelArea`; settings `panelsides`, `bottomh`.
  - _Checked:_ 0.1.49.

### Scrivener import

Bring in a manuscript and match its sections to scenes.

- [x] **SI-1 Choose what to import**
  - Choose one file with "#" headings, several files, or paste text: each heading or file becomes a section. [browser test]
  - Choose files 2 and 10: 2 comes first. [browser test]
  - _Built from:_ `ScrivenerImportModal`; `sectionsFromMarkdown`.
  - _Checked:_ 0.1.49.
- [x] **SI-2 Match sections to scenes automatically**
  - Import sections with the same titles as scenes: they say "Matched". Similar titles say "Check", and the rest "New scene". [browser test]
  - _Built from:_ `autoMatchSections`, `titleSimilarity`.
  - _Checked:_ 0.1.49.
- [x] **SI-3 Change a match**
  - Choose a scene that another section has: this one gets it, and the other becomes a new scene. [browser test]
  - _Built from:_ `reassign`.
  - _Checked:_ 0.1.49.
- [x] **SI-4 Skip a section**
  - Skip a section: nothing of it is imported. [browser test]
  - _Built from:_ `ScrivenerImportModal`.
  - _Checked:_ 0.1.49.
- [x] **SI-5 Replace the text of matched scenes**
  - Match scenes that have text: a warning first says how many will have it replaced. [browser test]
  - Leave the titles option alone: scenes keep their titles. Turn it on: they take the sections' titles. [browser test]
  - _Built from:_ `ManuscriptImport`.
  - _Checked:_ 0.1.49.
- [x] **SI-6 Add new scenes from the manuscript**
  - Choose "in order" or "unplaced": new scenes are placed or not to match, and the dialog names the chapter they go in (D-11). [browser test]
  - _Built from:_ `PlacementControl`; `ManuscriptImport`.
  - _Checked:_ 0.1.49.
- [x] **SI-7 Remove untouched starter scenes**
  - Leave that option on: starter scenes nobody has changed go, and changed ones stay. [browser test]
  - _Built from:_ `StarterScenes`, `ManuscriptImport`.
  - _Checked:_ 0.1.49.
- [x] **SI-8 Cancel or undo an import**
  - Press Escape before importing: nothing changes. [browser test]
  - Import, then press Undo once: the story is as it was. [browser test]
  - _Built from:_ `ScrivenerImportModal`.
  - _Checked:_ 0.1.49.
- [x] **SI-9 Start a new story from Scrivener**
  - Choose Scrivener in Start Over: the new story is empty and the import dialog opens. [browser test]
  - _Built from:_ `doStartOver` in `PlotTool`.
  - _Checked:_ 0.1.49.

## Wheel

The story as a circle, with scenes as wedges and unplaced scenes waiting in an outer track.

- [x] **WH-1 See the story as a wheel**
  - Open Wheel: placed scenes go round in story order, coloured by quarter, and unplaced ones sit in the outer track. [both]
  - Open it with no scenes: it still draws. [browser test]
  - _Built from:_ `RingView` and the geometry at 3459–3617, split into rings, wedges, track and labels; `SceneOrder`, `autoDistributeGaps`.
  - _Checked:_ 0.1.64.
- [x] **WH-2 Read a scene's details on the wheel**
  - Hover a scene: a pop-up shows its summary, words, target, threads, chapter and quarter. [both]
  - _Built from:_ `RingView`.
  - _Checked:_ 0.1.64.
- [x] **WH-3 Keep details open**
  - Press Space with scenes selected: their pop-ups stay. Space again, a click on one, or Escape closes them. [browser test]
  - _Built from:_ `RingView`.
  - _Checked:_ 0.1.64.
- [x] **WH-4 Go from scene to scene**
  - Press the Right or Left arrow: the next or previous scene is selected, stopping at the ends. [browser test]
  - _Built from:_ `RingView`.
  - _Checked:_ 0.1.64.
- [x] **WH-5 Select scenes on the wheel**
  - Click, Cmd+click and Shift+click: one, several or a range in story order is selected. Escape clears it. [browser test]
  - _Built from:_ `nextSelection`; `clickSelection`.
  - _Checked:_ 0.1.64.
- [x] **WH-6 Open a scene from the wheel**
  - Double-click a scene, or press Return with one selected: its editor opens. [browser test]
  - _Built from:_ `SceneEditorPopup`.
  - _Checked:_ 0.1.64.
- [x] **WH-7 Use the scene menu on the wheel**
  - Right-click or press and hold a scene: Open, Unplace and Delete are offered (D-3). [browser test]
  - _Built from:_ `ContextMenu`.
  - _Checked:_ 0.1.64.
- [ ] **WH-8 Place a scene by dragging it onto the wheel**
  - Drag it from the track to between two wedges: it is placed there and joins its neighbour's chapter. [both]
  - Move less than 6 pixels: it counts as a click. [browser test]
  - _Built from:_ `RingView`; `SceneMoves`.
- [ ] **WH-9 Unplace a scene by dragging it off the wheel**
  - Drag a wedge out to the track: it is unplaced. [both]
  - _Built from:_ `RingView`; `SceneMoves`.
- [x] **WH-10 Reorder scenes on the wheel**
  - Press Cmd+Right or Cmd+Left: the selected scenes move one place (D-15). [browser test]
  - _Built from:_ `moveByOne`; `SceneMoves`.
  - _Checked:_ 0.1.64.
- [ ] **WH-11 Add a scene on the outer track**
  - Hover the track and click "+": an unplaced "New Card" is added there. [browser test]
  - _Built from:_ `RingView`; `SceneList`.
- [ ] **WH-12 Delete scenes on the wheel**
  - Press Delete with scenes selected: they go, and a message offers Undo (D-2). [browser test]
  - _Built from:_ `RingView`; `SceneList`.
- [ ] **WH-13 Turn the wheel**
  - Use the Rotate slider, swipe sideways or twist on a trackpad: it turns. Reset puts it back. [both]
  - Reload: it starts unturned. [browser test]
  - _Built from:_ `RingView`.
- [x] **WH-14 Show only the chosen chapters**
  - Choose a chapter: only its scenes are on the wheel. [browser test]
  - _Built from:_ `filterByChapter`.
  - _Checked:_ 0.1.64.
- [x] **WH-15 Fade scenes that a filter leaves out**
  - Filter by a tag or stamp: the others fade to 15%. [both]
  - _Built from:_ `useFilters`.
  - _Checked:_ 0.1.64.
- [x] **WH-16 See stamps on the wheel**
  - Put four stamps on a scene: three show, then "+1". [browser test]
  - _Built from:_ `StickerBadges`; `Stickered`.
  - _Checked:_ 0.1.64.
- [x] **WH-17 Keep where unplaced scenes sit**
  - Export and import: they are at the same places on the track. [browser test]
  - _Built from:_ scene codec, `trackAngle`.
  - _Checked:_ 0.1.64.

### Hub

The words in the middle of the wheel.

- [ ] **HB-1 Name the journey stages**
  - Change any of the eight and press Save: the wheel shows them. Cancel changes nothing. [browser test]
  - _Built from:_ `RingView`.
- [ ] **HB-2 Name the contrasting pairs**
  - Change the words of the middle circle's corners or the outer circle's axes and press Save: the wheel shows them. [browser test]
  - _Built from:_ `RingView`.
- [ ] **HB-3 Hide a circle**
  - Hide any of the three: only that one goes. [browser test]
  - _Built from:_ `RingView`.
- [ ] **HB-4 Put the original words back**
  - Press "Reset to default": they return and all circles show, but only once Save is pressed. [browser test]
  - _Built from:_ `resetHubDrafts`; `CIRCLE_STAGES`, `DICHOTOMY_DEFAULT`.
- [ ] **HB-5 Keep the hub in the story file**
  - Export and import: the words and what is hidden come back. [browser test]
  - _Built from:_ codecs `CircleStages`, `Dichotomy`.

### Threads on the wheel

How threads run across the wheel.

- [ ] **WT-1 See threads as lines**
  - Choose Threads: each has a dot at the hub and lines to its scenes, solid to the first and last and dashed to the rest. [both]
  - Have none: it says "No threads yet — add a thread to a scene first." [browser test]
  - _Built from:_ `RingView`; `ThreadBook`.
- [ ] **WT-2 Pick out a thread**
  - Hover its dot: its lines stand out. Click the dot or its button: they stay so. "All threads" ends it. [browser test]
  - Read the hint: it says that a click picks out and a double-click edits (D-14). [browser test]
  - _Built from:_ `RingView`.
- [ ] **WT-3 Pick out a scene's threads**
  - Click a scene: every thread it belongs to is picked out (D-4). [browser test]
  - _Built from:_ `RingView`; `Taggable`.
- [ ] **WT-4 Link a scene by dragging a thread**
  - Drag a thread's dot onto a scene: the scene joins it. [both]
  - _Built from:_ `RingView`; `ThreadBook`.
- [ ] **WT-5 Open a thread from the wheel**
  - Double-click its dot, or click its button: its window opens. [browser test]
  - _Built from:_ `ThreadEditPopup`.

### Wheels by chapter

A small wheel for each chapter.

- [ ] **WC-1 See a wheel for each chapter**
  - Choose "By chapter": each has its own. "Wrap" puts them in rows, and "Continuum" in one line. [both]
  - Select scenes in one and press a key: only that wheel responds. [browser test]
  - _Built from:_ `RingChaptersView`.
- [ ] **WC-2 Turn one chapter's wheel**
  - Turn one: the others stay. [browser test]
  - _Built from:_ `RingChaptersView`.
- [ ] **WC-3 Rename a chapter from its wheel**
  - Double-click its title and type: it changes everywhere. [browser test]
  - _Built from:_ `RingChaptersView`; `Titled`.
- [ ] **WC-4 Open a chapter's notes from its wheel**
  - Press its Jotter button: the Jotter opens on that chapter. A dot shows which chapters have notes. [browser test]
  - _Built from:_ `openChapterPad`, `ScratchPad`.

### Matching on the wheel

Match imported sections to scenes by hand. This waits for the Scrivener import into a story that already has scenes.

- [ ] **WM-1 Match imported sections on the wheel**
  - Choose "Match on the wheel" in the import and drop sections on scenes: matched scenes have a green outline. [both]
  - Press Finish: they are imported, and one Undo reverts it. [browser test]
  - _Built from:_ `ImportMatchPanel`; `ManuscriptImport`, `reassign`.

### Threads panel

The list beside the wheel, and the window for editing one thread, shared with Threads.

- [ ] **TP-1 List threads by whether they are resolved**
  - Choose All, Unresolved or Resolved: only those are listed, each with its scenes. [browser test]
  - _Built from:_ `ThreadsPanel`, `ThreadsPanelRow`.
- [ ] **TP-2 Mark a thread as resolved**
  - Tick Resolved: it moves to the resolved list everywhere, and is saved in the story. [browser test]
  - _Built from:_ `setResolved`; `ThreadBook`.
  - _Checked:_ 0.1.84, in Threads and the thread window. Not checked in the Wheel's panel, which isn't built yet.
- [x] **TP-3 Rename a thread**
  - Type a new name and press Return: its scenes, notes and colour keep up. [browser test]
  - Use a name that is taken: it is refused with a message. [browser test]
  - _Built from:_ `threadRename`; `ThreadBook`.
  - _Checked:_ 0.1.84, from Threads.
- [x] **TP-4 Colour a thread**
  - Choose a colour: it changes everywhere. "Reset to auto" takes it back. [browser test]
  - _Built from:_ `ThreadEditPopup`; `ThreadBook`.
  - _Checked:_ 0.1.84, from Threads.
- [x] **TP-5 Add a scene to a thread from its window**
  - Choose a scene and press "+ Add scene": it joins, and Start, Step and End settle. Scenes already in it aren't offered. [browser test]
  - _Built from:_ `threadAddRole`; `ThreadBook`.
  - _Checked:_ 0.1.84, from Threads.
- [x] **TP-6 Make a new scene for a thread**
  - Press "+ New unplaced card", type a title and press Return: it is made in the last chapter and joins the thread. [browser test]
  - _Built from:_ `threadNewCard`; `ThreadBook`.
  - _Checked:_ 0.1.84, from Threads.
- [x] **TP-7 Take a scene out of a thread from its window**
  - Press × on it: it leaves the thread, and the scene stays. [browser test]
  - _Built from:_ `ThreadEditPopup`; `ThreadBook`.
  - _Checked:_ 0.1.84, from Threads.
- [x] **TP-8 Write notes on a thread**
  - Type notes, export and import: they come back. [browser test]
  - _Built from:_ `ThreadEditPopup`; codec `ThreadNotes`.
  - _Checked:_ 0.1.84, from Threads.
- [x] **TP-9 Read a thread's scenes in a row**
  - Press "Show scene text", or click scenes in the window: their texts open in the scene text panel. [browser test]
  - _Built from:_ `showSharedScenes`; scene text panel.
  - _Checked:_ 0.1.84, from Threads.
- [x] **TP-10 Switch to another thread**
  - Choose one from the menu at the top: the window shows it without closing. [browser test]
  - _Built from:_ `ThreadEditPopup`.
  - _Checked:_ 0.1.84, from Threads.
- [x] **TP-11 Delete a thread**
  - Press Delete twice: it leaves every scene, and the scenes stay. [browser test]
  - _Built from:_ `threadDelete`; `ThreadBook`.
  - _Checked:_ 0.1.84, from Threads.
- [x] **TP-12 Move the thread window**
  - Drag it: it stays in reach, and its place is remembered on this device. [browser test]
  - _Built from:_ `ThreadEditPopup`; setting `threadwinpos`.
  - _Checked:_ 0.1.84, from Threads.

### Set up

One bar for arranging the page. None of it is saved in the story.

- [ ] **SU-1 Choose which tabs show**
  - Untick a tab: it moves to "More", and still opens from there. [browser test]
  - Open the app for the first time on a touch screen: only Wheel and Ideas show. [browser test]
  - _Built from:_ `TabsCustomiser`, `MoreTabs`; setting `tabs`.
- [ ] **SU-2 Reorder tabs**
  - Drag one or use its arrows: the tabs take that order, also after a reload. [browser test]
  - _Built from:_ `TabsCustomiser`; setting `tabs`.
- [ ] **SU-3 Choose which tab opens first**
  - Mark one and reload: it opens first. [browser test]
  - _Built from:_ `TabsCustomiser`; setting `tabs`.
- [ ] **SU-4 Put the tabs back**
  - Press "Reset to default": every tab shows in the original order, and Wheel opens first. [browser test]
  - _Built from:_ `normaliseTabPrefs`.
- [ ] **SU-5 Move the wheel**
  - Choose left, centre or right, or drag it: it moves there, also after a reload. [both]
  - _Built from:_ `SetupBar`; setting `textlayout`.
- [ ] **SU-6 Resize the wheel**
  - Choose from 40% to 160%: it takes that size. It starts at 100%. [both]
  - _Built from:_ `SetupBar`; setting `textlayout`.
- [ ] **SU-7 Set how the scene text opens**
  - Choose side or drawer, and how much it covers, from 10% to 100%: it opens that way. [browser test]
  - _Built from:_ `SetupBar`; settings `panelmode`, `textlayout`.
- [ ] **SU-8 Hide parts of the page**
  - Hide the Hub button, outer track or word meter: it goes, also after a reload. [browser test]
  - Click where the hidden track was: nothing is added (D-7). [browser test]
  - _Built from:_ `SetupBar`; setting `uihide`.
- [ ] **SU-9 Reset the layout**
  - Press "Reset layout": every window, panel and hidden part goes back to how it started. The story and tabs stay. [browser test]
  - _Built from:_ `resetWindows`.

### Tips

One-time hints beside what they are about.

- [ ] **HN-1 See and dismiss tips**
  - Open Wheel with unplaced scenes: a tip says how to place one. "Got it" hides it, also after a reload. [browser test]
  - _Built from:_ `TipBubble`; setting `tips-seen`.
- [ ] **HN-2 Show the tips again**
  - Turn on Help and press "Reset tips": they come back. [browser test]
  - _Built from:_ `resetTips`.

## Book

The book's outline: parts, and the chapters in them.

- [x] **BK-1 See the outline of the book**
  - Open Book: each part is a band with its name and chapter numbers, and chapters without one are under "No Part". [browser test]
  - Choose a chapter in the chapter bar: the whole book still shows, and it says so (D-9). [browser test]
  - _Built from:_ `BookStructureView`; `structureBands`.
  - _Checked:_ 0.1.70.
- [ ] **BK-2 See a chapter's size at a glance**
  - Look at a chapter: it shows its number, title, scenes and words, and a square per scene, up to 24 and then "+N". Placed ones are darker. [both]
  - _Built from:_ `BookStructureView`.
  - _Checked:_ 0.1.70, by the browser tests. Not tried by hand yet.
- [ ] **BK-3 Reorder chapters in the outline**
  - Drag a chapter onto another: it goes before it. [both]
  - Open another view: it follows the new order. [browser test]
  - _Built from:_ `structureDrop`; `ChapterList`.
  - _Checked:_ 0.1.70, by the browser tests. Not tried by hand yet.
- [x] **BK-4 Move a chapter to another part**
  - Drag it onto a part, or onto a chapter there: it joins that part. [browser test]
  - Take the last chapter out of a part: that part goes. [browser test]
  - _Built from:_ `structureDrop`; `PartList`.
  - _Checked:_ 0.1.70.
- [x] **BK-5 Start a new part**
  - Drop a chapter on "Drop a chapter here to start a new Part": a part is made, named "Part N" with the next free number. [browser test]
  - _Built from:_ `structureDrop`; `PartList`.
  - _Checked:_ 0.1.70.
- [x] **BK-6 Take a chapter out of its part**
  - Drop it on "leave it without a Part": it moves to the end, outside any part. [browser test]
  - _Built from:_ `structureDrop`, `mergeNoPart`.
  - _Checked:_ 0.1.70.
- [ ] **BK-7 Reorder parts**
  - Drag a part by its "⋮⋮" grip onto another: all of it moves before that one. [both]
  - _Built from:_ `structureDrop`; `PartList`.
  - _Checked:_ 0.1.70, by the browser tests. Not tried by hand yet.
- [x] **BK-8 Move chapters and parts with the keyboard**
  - Use only the keyboard: both can be moved. The prototype can't. [browser test]
  - _Built from:_ new; `structureDrop`.
  - _Checked:_ 0.1.70.
- [x] **BK-9 Rename a part in the outline**
  - Double-click its name and type: Return saves it, and Escape leaves it as it was. [browser test]
  - _Built from:_ `BookStructureView`; `Named`.
  - _Checked:_ 0.1.70.
- [x] **BK-10 Remove a part in the outline**
  - Press ×: its chapters and scenes stay. If it has a note, it asks first. [browser test]
  - _Built from:_ `BookStructureView`; `PartList`.
  - _Checked:_ 0.1.70.
- [x] **BK-11 Colour a chapter from the outline**
  - Press its colour square: the Colours window opens on that chapter. [browser test]
  - _Built from:_ `ColourWindow`; `ChapterList`.
  - _Checked:_ 0.1.70.
- [x] **BK-12 Find chapters by tag**
  - Choose a tag: chapters with no scene that has it fade to 30%. [browser test]
  - _Built from:_ `TagFilterBar`; `useFilters`.
  - _Checked:_ 0.1.70.
- [x] **BK-13 Keep the outline in the story file**
  - Export and import: order, parts and colours come back. [browser test]
  - _Built from:_ codecs `Chapters`, `Parts`, `ChapterColors`.
  - _Checked:_ 0.1.70.

## Threads

Every thread in the story, as rows (Swimlanes) or as lines that meet (Web).

- [x] **TH-1 See threads as rows**
  - Open Threads: each has a row of its scenes in story order, called Start, Step 1, Step 2 and End. [browser test]
  - Have a thread with no scenes: it says "No links yet". Have no threads: it says how to begin. [browser test]
  - Choose a chapter in the chapter bar: the whole story still shows, and it says so (D-9). [browser test]
  - _Built from:_ `ThreadLibraryView`; a `Thread` class, `ThreadBook`.
  - _Checked:_ 0.1.84.
- [ ] **TH-2 See where threads meet**
  - Choose Web: each thread is a line, and scenes in more than one are larger grey dots where lines meet. [both]
  - Reorder chapters: scenes in Web follow story order (D-14). [browser test]
  - Hover a dot: its place in the thread and its title show. [browser test]
  - _Built from:_ `ThreadLibraryView`; `SceneOrder`.
  - _Checked:_ 0.1.84, by the browser tests. Not tried by hand yet.
- [x] **TH-3 Open a scene from a thread**
  - Click a scene in either layout: its editor opens. [browser test]
  - _Built from:_ `CardEditModal`.
  - _Checked:_ 0.1.84.
- [x] **TH-4 Pick out one thread**
  - Click it in the list: the others fade. Click it again or press "Clear filters": they come back. [browser test]
  - _Built from:_ `ThreadLibraryView`.
  - _Checked:_ 0.1.84.
- [x] **TH-5 Add a thread**
  - Press "+ New thread", type a name and press Return: it is added. A name that is taken is refused with a message. [browser test]
  - _Built from:_ `ThreadLibraryView`; `ThreadBook`.
  - _Checked:_ 0.1.84.
- [x] **TH-6 Edit a thread**
  - Double-click it anywhere: its window opens, with everything listed under Threads panel. [browser test]
  - Do it in Web: the window says to switch to Swimlanes to change links. [browser test]
  - _Built from:_ `ThreadEditPopup`; `ThreadBook`.
  - _Checked:_ 0.1.84.
- [ ] **TH-7 Mark a thread as resolved in the library**
  - Tick it: it turns grey here, and moves to Resolved in the Wheel's panel. [browser test]
  - _Built from:_ `setResolved`; `ThreadBook`.
  - _Checked:_ 0.1.84, in this view and the thread window. Not checked in the Wheel's panel, which isn't built yet.
- [x] **TH-8 Clear the links of every thread**
  - Choose "Clear Threads…", then "Clear links only": scenes leave their threads, and the names stay. [browser test]
  - Read the dialog: it says that Undo brings them back, and Undo does (D-14). [browser test]
  - _Built from:_ `doClearThreads`; `ThreadBook`.
  - _Checked:_ 0.1.84.
- [x] **TH-9 Clear every thread**
  - Choose "Clear hubs & links": the threads go too, with their notes, colours and resolved marks. [browser test]
  - _Built from:_ `doClearThreads`; `ThreadBook`.
  - _Checked:_ 0.1.84.
- [x] **TH-10 Keep threads in the story file**
  - Export and import: threads, their links, notes, colours, rows and resolved marks come back. [browser test]
  - _Built from:_ codecs `Threads`, `ThreadNotes`, `ThreadColors`, `ThreadLanes`, `ThreadResolved`.
  - _Checked:_ 0.1.84.

## Tags

The library of people, places, objects or anything else, and every scene that has them.

- [x] **TG-1 Browse the library**
  - Open Tags: tags are grouped by type, with the number of scenes. With none, it says how to start. [browser test]
  - Choose a chapter in the chapter bar: the whole story is still covered, and it says so (D-9). [browser test]
  - _Built from:_ `TagsView`; `TagLibrary`.
  - _Checked:_ 0.1.89.
- [x] **TG-2 Open the library over another view**
  - Press "Library…" in a tag filter: it opens over the view, and Escape goes back. [browser test]
  - _Built from:_ `openLibrary` in `PlotTool`.
  - _Checked:_ 0.1.89.
- [x] **TG-3 Search tags**
  - Type a tag's name or one of its other names: it is found. [browser test]
  - _Built from:_ `TagsView`; `Aliased`.
  - _Checked:_ 0.1.89.
- [x] **TG-4 Add a tag**
  - Press "+ New tag" and type: Return adds it, and Escape cancels. [browser test]
  - _Built from:_ `TagsView`; `TagLibrary`.
  - _Checked:_ 0.1.89.
- [x] **TG-5 Rename a tag**
  - Type a new name: it changes everywhere. [browser test]
  - Use a name that is taken, in any capitals: it is refused with a message. [browser test]
  - _Built from:_ `tagRename`; `TagLibrary`.
  - _Checked:_ 0.1.89.
- [x] **TG-6 Set a tag's type**
  - Choose or type a type: the tag moves to that group. [browser test]
  - _Built from:_ `TagsView`; `TagLibrary`.
  - _Checked:_ 0.1.89.
- [x] **TG-7 Colour a tag**
  - Choose a colour: the tag has it everywhere. [browser test]
  - _Built from:_ `TagsView`; `TagLibrary`.
  - _Checked:_ 0.1.89.
- [x] **TG-8 Give a tag other names**
  - Add one: the text is searched for it too, and it shows how often it appears. × removes it. [browser test]
  - _Built from:_ `tagAliasAdd`, `tagAliasRemove`; `Aliased`.
  - _Checked:_ 0.1.89.
- [x] **TG-9 Merge two tags**
  - Choose "Merge into…" and a tag: it asks for a second click. Then scenes, other names and decisions move to that tag (D-8). [browser test]
  - Press Undo: both are back as they were. [browser test]
  - _Built from:_ `tagMerge`; `TagLibrary`.
  - _Checked:_ 0.1.89.
- [x] **TG-10 Delete a tag**
  - Press Delete: it asks "Delete tag from N scenes?" for 3 seconds. The scenes stay. [browser test]
  - _Built from:_ `ArmButton`, `tagDelete`; `TagLibrary`.
  - _Checked:_ 0.1.89.
- [x] **TG-11 See and open a tag's scenes**
  - Open a tag: its scenes are listed in story order, and a click opens the scene's editor. [browser test]
  - _Built from:_ `TagsView`; `TagLinks`.
  - _Checked:_ 0.1.89.
- [x] **TG-12 Name the words a tag stands on**
  - Edit the passage beside a scene: it is saved in the story. [browser test]
  - _Built from:_ `TagRowAnchor`; `TagLinks`.
  - _Checked:_ 0.1.89.
- [x] **TG-13 Untag a scene from the library**
  - Press × beside a scene: only that scene loses the tag. [browser test]
  - _Built from:_ `TagsView`; `TagLinks`.
  - _Checked:_ 0.1.89.
- [x] **TG-14 Tag scenes that mention it**
  - Use a tag's name in a scene without tagging it: the scene says "found but not tagged", with "Tag scene" and "Tag all N". [browser test]
  - Write "Annual" with a tag called Ann: it isn't counted. [browser test]
  - _Built from:_ `scanProject`; `TagSearch`.
  - _Checked:_ 0.1.89.
- [x] **TG-15 Scan the whole text for tags**
  - Press "Scan text…": everything found is listed and ticked. All, None and single ticks work. [browser test]
  - Press "Tag selected": those are tagged, and one Undo reverts them all. [browser test]
  - Press "Scan text for tags…" in a tag filter: the library opens with the scan showing. [browser test]
  - _Built from:_ `TagsView`; `TagSearch`, `TagLinks`.
  - _Checked:_ 0.1.89.
- [x] **TG-16 Decide what an unclear name means**
  - Set a reference to Ignore, Review or Assign, with its possible tags: the choice is kept. [browser test]
  - Choose a tag, or Neither, for one scene: only that scene follows it. [browser test]
  - _Built from:_ `tagRefSet`, `tagResolve`; `TagReferences`.
  - _Checked:_ 0.1.89.
- [x] **TG-17 Sort out names shared by two tags**
  - Give two tags the same name: scenes that use it are listed for a decision, and never tagged by guessing. [browser test]
  - _Built from:_ `scanText`; `TagReferences`, `TagSearch`.
  - _Checked:_ 0.1.89.
- [x] **TG-18 Find names that have no tag yet**
  - Open Unassigned: capitalised words in two or more scenes are listed, up to 60. [browser test]
  - Choose "New tag…" or "Add to existing…": the word becomes a tag, or another name for one. [browser test]
  - _Built from:_ `UnassignedRow`; `TagSearch`.
  - _Checked:_ 0.1.89.
- [x] **TG-19 Dismiss a word, and restore it**
  - Dismiss a word: it moves to "Dismissed words". Restore brings it back. [browser test]
  - _Built from:_ `UnassignedRow`; `TagReferences`.
  - _Checked:_ 0.1.89.
- [x] **TG-20 Keep tags in the story file**
  - Export and import: tags, types, colours, other names, links and decisions come back. [browser test]
  - _Built from:_ codecs `Tags`, `TagRefs`, `TagResolutions`.
  - _Checked:_ 0.1.89.

## Count

Word counts and targets for the book and for each scene.

- [x] **CO-1 See the book's totals**
  - Open Count: the total, goal, what remains and the average per written scene show. [browser test]
  - Choose a chapter: these still cover the whole book, and say so (D-13). [browser test]
  - Have no scenes: they are zero, and nothing breaks. [browser test]
  - _Built from:_ `WordCountView`, `wordStats`; `WordBudget`.
  - _Checked:_ 0.1.92.
- [x] **CO-2 Set a goal for the book**
  - Type a goal: what remains is worked out. Empty it: it says "not set". [browser test]
  - _Built from:_ `WordCountView`; `WordBudget`.
  - _Checked:_ 0.1.92.
- [x] **CO-3 See each scene's count**
  - Look at the table: scenes are in story order, with chapter, words, target and progress. [browser test]
  - Choose a chapter: only its scenes are listed. [browser test]
  - Click a row: Edit scene and the scene text panel follow it. [browser test]
  - _Built from:_ `WordCountView`; `SceneOrder`.
  - _Checked:_ 0.1.92.
- [x] **CO-4 Type a scene's word count**
  - Type words for a scene with no text: they count. [browser test]
  - Look at a scene with text: its number comes from the text and can't be typed over (D-12). [browser test]
  - _Built from:_ `parseWords`; `Drafted`.
  - _Checked:_ 0.1.92.
- [x] **CO-5 Set a scene's target**
  - Type a target: the scene keeps it. Clear it: it shares what remains again. [browser test]
  - _Built from:_ `WordCountView`; `WordBudget`.
  - _Checked:_ 0.1.92.
- [x] **CO-6 Share the goal among unwritten scenes**
  - Set a goal: scenes with no words and no target show an equal share as "~N". [browser test]
  - Write more or less in a scene: the shares change to fit. [browser test]
  - _Built from:_ `wordStats`; `WordBudget`.
  - _Checked:_ 0.1.92.
- [x] **CO-7 Divide the goal equally**
  - Press "Divide goal equally": every counted scene gets the same target, which the button names first. It is off without a goal. [browser test]
  - _Built from:_ `WordCountView`; `WordBudget`.
  - _Checked:_ 0.1.92.
- [x] **CO-8 Set or clear every target**
  - Type a number and press "Set all", then "Clear all targets": every counted scene has it, then none does. Each is one Undo. [browser test]
  - _Built from:_ `WordCountView`; `WordBudget`.
  - _Checked:_ 0.1.92.
- [x] **CO-9 Include unplaced scenes**
  - Tick it: they count here and in the word meter. Unticked, they are grey and say "unplaced, not counted". [browser test]
  - Reload: it is unticked. [browser test]
  - _Built from:_ `WordCountView`, `WordMeter`; `WordBudget`.
  - _Checked:_ 0.1.92.
- [ ] **CO-10 See progress across the book**
  - Have two or more scenes: a line shows words adding up, and a dashed one an even pace to the goal. [both]
  - _Built from:_ `WordCountView`.
  - _Checked:_ 0.1.92, by the browser tests. Not tried by hand yet.
- [x] **CO-11 Open Count from any view**
  - Press "Word count" on the word meter: Count opens. [browser test]
  - _Built from:_ `WordMeter`.
  - _Checked:_ 0.1.92.
- [x] **CO-12 Keep goals in the story file**
  - Export and import: the goal, words and targets come back. [browser test]
  - _Built from:_ codec `WordGoal` and scenes.
  - _Checked:_ 0.1.92.

## Staves

Threads as music: each is a stave, each scene in it is a note, and height is how intense it is there.

- [ ] **SV-1 See threads as staves**
  - Open Staves: each thread with scenes is a stave, scenes run in story order, and bar lines divide chapters. [both]
  - Look at the notes: the first is hollow, the last is ringed and those between are small. [both]
  - Have no threads: it says "No threads yet — add a thread to a scene to see it here." [browser test]
  - _Built from:_ `StavesView`; `ThreadBook`, `SceneOrder`.
  - _Checked:_ 0.1.98, by the browser tests. Not tried by hand yet.
- [ ] **SV-2 Set intensity by dragging**
  - Drag a note 4 pixels or more: it moves in half steps from 1 to 5. A note never set sits in the middle. [both]
  - _Built from:_ `StavesView`; a trait for thread links.
  - _Checked:_ 0.1.98, by the browser tests. Not tried by hand yet.
- [x] **SV-3 Set intensity with the keyboard**
  - Choose a note and use the keyboard: it goes up or down. The prototype can't. [browser test]
  - _Built from:_ new; the same trait.
  - _Checked:_ 0.1.98.
- [x] **SV-4 See the story's overall energy**
  - Change an intensity: the "Overall energy" line changes to match. [browser test]
  - _Built from:_ `StavesView`.
  - _Checked:_ 0.1.98.
- [ ] **SV-5 Read a note's details**
  - Hover a note: its scene, chapter, thread, intensity and other threads show. [both]
  - _Built from:_ `StavesView`.
  - _Checked:_ 0.1.98, by the browser tests. Not tried by hand yet.
- [x] **SV-6 Select notes**
  - Click one, then Cmd+click or Shift+click others: they are added one at a time. Escape or empty space clears them. [browser test]
  - _Built from:_ `StavesView`.
  - _Checked:_ 0.1.98.
- [x] **SV-7 Open a scene from a note**
  - Double-click a note, or choose Open in its menu: the scene's editor opens. [browser test]
  - _Built from:_ `SceneEditorPopup`, `ContextMenu`.
  - _Checked:_ 0.1.98.
- [ ] **SV-8 Remove scenes from threads**
  - Press Delete, or choose "Remove from thread" and confirm: they leave those threads and stay in the story. First and last settle again. [browser test]
  - Press and hold a note on a touch screen: the menu opens. [both]
  - _Built from:_ `removeNotes`; `ThreadBook`.
  - _Checked:_ 0.1.98, by the browser tests. Not tried by hand yet.
- [ ] **SV-9 Play the story**
  - Press Play: each scene is a beat, higher notes are more intense, and a line moves along. [both]
  - Press Stop, reach the end or leave the view: it goes quiet. [both]
  - _Built from:_ `startPlay`, `stopPlay`, in a hook of their own.
  - _Checked:_ 0.1.98, by the browser tests. Not tried by hand yet.
- [ ] **SV-10 Choose major or minor**
  - Change it and play: the notes use that scale. It starts on Major each time. [both]
  - _Built from:_ `StavesView`.
  - _Checked:_ 0.1.98, by the browser tests. Not tried by hand yet.
- [ ] **SV-11 Choose the tempo**
  - Choose from 60 to 180 and play: it goes at that speed. It starts at 100 each time. [both]
  - _Built from:_ `StavesView`.
  - _Checked:_ 0.1.98, by the browser tests. Not tried by hand yet.
- [ ] **SV-12 Silence a thread**
  - Click its name above the staves: it fades and is silent. Click again: it is back. [both]
  - _Built from:_ `StavesView`.
  - _Checked:_ 0.1.98, by the browser tests. Not tried by hand yet.
- [x] **SV-13 Show only the chosen chapters**
  - Choose a chapter: only its scenes show and play. [browser test]
  - _Built from:_ `filterByChapter`.
  - _Checked:_ 0.1.98.
- [x] **SV-14 Keep intensity in the story file**
  - Export and import: every note is at the same height. [browser test]
  - _Built from:_ codec for `Thread` links.
  - _Checked:_ 0.1.98.

## Ideas

A board of quick notes and sketches that can turn into scenes.

- [x] **ID-1 Capture an idea**
  - Type and press Return: a card appears in the part of the board you can see, and the box is ready for the next. Empty text adds nothing. [browser test]
  - Open Ideas with none: it says "No ideas yet. Type one above." [browser test]
  - _Built from:_ `IdeasView`; an `Idea` class and an idea board trait on `Story`.
  - _Checked:_ 0.1.103.
- [x] **ID-2 Give an idea a type**
  - Choose a dot first: the card is a Place, Person, Event, Object or Theme, in that colour. It starts on Event. [browser test]
  - Choose another in the Sketch panel: the card changes. [browser test]
  - _Built from:_ `IDEA_TYPES`; `ideaType`.
  - _Checked:_ 0.1.103.
- [ ] **ID-3 Arrange cards freely**
  - Drag a card in Free: it stays where it is put, inside the board. [both]
  - _Built from:_ `IdeasView`; a trait for an idea's place.
  - _Checked:_ 0.1.103, by the browser tests. Not tried by hand yet.
- [x] **ID-4 Snap cards while dragging**
  - Turn on "Snap while dragging" and drag: the card goes to the nearest place on the grid. [browser test]
  - _Built from:_ `IdeasView`.
  - _Checked:_ 0.1.103.
- [ ] **ID-5 Arrange cards in a grid**
  - Choose Grid and drag a card: the others make room, and the new order is kept. [both]
  - Change Columns from 2 to 8: the cards fill that many. It starts at 4. [browser test]
  - _Built from:_ `IdeasView`, with Free and Grid as two layouts.
  - _Checked:_ 0.1.103, by the browser tests. Not tried by hand yet.
- [x] **ID-6 Tidy the board**
  - Press "Tidy up": cards move to their nearest free place on the grid without overlapping. One Undo puts them back. [browser test]
  - _Built from:_ `tidy`.
  - _Checked:_ 0.1.103.
- [x] **ID-7 Shuffle the board**
  - Press Shuffle: cards scatter, and one Undo puts them back. [browser test]
  - _Built from:_ `shuffle`.
  - _Checked:_ 0.1.103.
- [ ] **ID-8 Move around the board**
  - Swipe, scroll or drag the empty board: the other half comes into view. [both]
  - Open a board in a narrower window: every card can still be reached (D-14). [browser test]
  - _Built from:_ `IdeasView`.
  - _Checked:_ 0.1.103, by the browser tests. Not tried by hand yet.
- [x] **ID-9 Use the map of the board**
  - Click the small map: the board jumps there. [browser test]
  - _Built from:_ `IdeasView`.
  - _Checked:_ 0.1.103.
- [x] **ID-10 Select several ideas**
  - Cmd+click or Shift+click cards: each is added or taken out. Click the empty board: none is selected. [browser test]
  - _Built from:_ `IdeasView`.
  - _Checked:_ 0.1.103.
- [x] **ID-11 Merge ideas**
  - Select two or more and press Merge: one card has all their words and sketches, and the originals go to Used. [browser test]
  - _Built from:_ `merge`.
  - _Checked:_ 0.1.103.
- [x] **ID-12 Pair two ideas at random**
  - Press Pair: two different ideas show with "what connects them?". With fewer than two, it asks for more. [browser test]
  - _Built from:_ `pair`.
  - _Checked:_ 0.1.103.
- [x] **ID-13 Capture ideas against the clock**
  - Press "5-min burst": a bar shows time passed and left, then "Time's up". Stop ends it early. [browser test]
  - _Built from:_ `startBurst`.
  - _Checked:_ 0.1.103.
- [x] **ID-14 Park an idea, and bring it back**
  - Drag a card onto Parked, or press Park: it leaves the board. Click it there: it returns. [browser test]
  - _Built from:_ `IdeasView`.
  - _Checked:_ 0.1.103.
- [x] **ID-15 Turn an idea into a scene**
  - Drop a card on "+ New unplaced scene": a scene is made in the last chapter. Its title is the first line, up to 80 characters, and longer text is its summary. [browser test]
  - Do the same without a mouse: it works. The prototype can't. [browser test]
  - _Built from:_ `onUp` in `IdeasView`; `SceneList`.
  - _Checked:_ 0.1.103.
- [x] **ID-16 Add an idea to a scene**
  - Drop a card on a scene in the list: its words go at the end of the summary, and formatting there stays. [browser test]
  - _Built from:_ `onUp` in `IdeasView`; `SceneList`.
  - _Checked:_ 0.1.103.
- [x] **ID-17 Bring back a used idea**
  - Click a card in Used: it returns to the board. The scene it made stays. [browser test]
  - _Built from:_ `IdeasView`.
  - _Checked:_ 0.1.103.
- [x] **ID-18 Colour ideas**
  - Select cards and choose a colour in the Colours window: they change, and their type stays. [browser test]
  - _Built from:_ `ColourWindow`.
  - _Checked:_ 0.1.103.
- [x] **ID-19 Keep ideas in the story file**
  - Export and import: words, types, places, order, colours, sketches and status come back. [browser test]
  - Reload: Free, 4 columns and no snapping are chosen again. [browser test]
  - _Built from:_ codec `Ideas`.
  - _Checked:_ 0.1.103.

### Sketch panel

Draw on an idea, and edit its words.

- [x] **SK-1 Edit an idea's words**
  - Click a card and type in the panel: the card changes. [browser test]
  - _Built from:_ `IdeasView`.
  - _Checked:_ 0.1.103.
- [ ] **SK-2 Open, close and resize the panel**
  - Click the SKETCH tab: it opens or closes. Pull it: it resizes, up to 620 pixels. [both]
  - _Built from:_ `IdeasView`.
  - _Checked:_ 0.1.103, by the browser tests. Not tried by hand yet.
- [ ] **SK-3 Draw on an idea**
  - Draw with the Pen or Marker in any of four colours: it shows here and small on the card. [both]
  - Switch look: the ink takes that look's colours. [both]
  - _Built from:_ `SketchPad`, `InkThumb`, `drawInkStroke`; `encodeInk`.
  - _Checked:_ 0.1.103, by the browser tests. Not tried by hand yet.
- [ ] **SK-4 Draw with a pencil or finger**
  - Use a pencil on a tablet: it draws, wider with pressure, and a finger scrolls. Tick "Finger draws": a finger draws too. [hand]
  - _Built from:_ `SketchPad`.
  - _Checked:_ 0.1.103, drawing wider with pressure, by the browser tests. Not tried by hand yet.
- [ ] **SK-5 Erase part of a sketch**
  - Use the Eraser: only what it touches goes. [both]
  - _Built from:_ `SketchPad`.
  - _Checked:_ 0.1.103, by the browser tests. Not tried by hand yet.
- [x] **SK-6 Take back the last stroke**
  - Press the panel's Undo: only that stroke goes. [browser test]
  - _Built from:_ `decodeInk`, `encodeInk`.
  - _Checked:_ 0.1.103.
- [x] **SK-7 Clear a sketch**
  - Press Clear: it asks "Sure?", then the drawing goes and the words stay. [browser test]
  - _Built from:_ `IdeasView`.
  - _Checked:_ 0.1.103.
- [x] **SK-8 Know when a sketch is full**
  - Fill it to 100 KB: it warns when nearly full, then stops adding and says so. Nothing drawn is lost. [browser test]
  - _Built from:_ `INK_CAP`.
  - _Checked:_ 0.1.103.
- [x] **SK-9 Delete an idea**
  - Press Delete: it asks "Sure?", then the card goes. Undo brings it back. [browser test]
  - _Built from:_ `IdeasView`.
  - _Checked:_ 0.1.103.

## Decisions for the owner

Each one has a suggested default. Build that, without waiting. If the owner decides otherwise, the answer is recorded here and replaces it.

| #    | Question                                                                                                                                                                                                                                  | Options                                                                                                        | Suggested default                                                                                                                                                                                            |
| ---- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| D-1  | In the prototype, pressing Backspace while writing in the scene text panel or the Jotter can delete the scenes selected behind it, in Overview, List and Staves. Should view keys work while typing?                                      | A: never while typing. B: as the prototype                                                                     | **A.** Suggested default: build this. The owner may change it later. B loses work.                                                                                                                           |
| D-2  | The Delete key removes selected scenes at once, though the menu asks first. What should the key do?                                                                                                                                       | A: delete, and show a message with Undo. B: ask first. C: delete silently, as now                              | **A.** Suggested default: build this. The owner may change it later. Quick, and a slip is easy to see and reverse.                                                                                           |
| D-3  | Help promises a right-click menu in every view, but the wheel has none. Add it?                                                                                                                                                           | A: add Open, Unplace and Delete. B: leave it out and correct the help                                          | **A.** Suggested default: build this. The owner may change it later.                                                                                                                                         |
| D-4  | In the wheel's Threads mode, clicking a scene picks out only the first of its threads. Which should it pick out?                                                                                                                          | A: all of them. B: only the first                                                                              | **A.** Suggested default: build this. The owner may change it later.                                                                                                                                         |
| D-5  | Find & replace misses chapter titles, the chapter, part and book notes in the Jotter, and ideas. Should it search them?                                                                                                                   | A: add each as a place that can be unticked. B: leave them out                                                 | **A.** Suggested default: build this. The owner may change it later. Each starts ticked, like the others.                                                                                                    |
| D-6  | The same thread can be added to a scene twice, and Return doesn't add one. Change both?                                                                                                                                                   | A: refuse a second copy, and let Return add. B: as the prototype                                               | **A.** Suggested default: build this. The owner may change it later.                                                                                                                                         |
| D-7  | With the wheel's outer track hidden, clicking where it was still adds scenes that can't be seen. What should hiding do?                                                                                                                   | A: hide it fully, so it takes no clicks. B: as the prototype                                                   | **A.** Suggested default: build this. The owner may change it later.                                                                                                                                         |
| D-8  | Merging one tag into another happens as soon as it is chosen, though deleting a tag asks first. Should merging ask too?                                                                                                                   | A: ask for a second click. B: at once, with Undo                                                               | **A.** Suggested default: build this. The owner may change it later.                                                                                                                                         |
| D-9  | Book, Threads and Tags ignore the chapter chosen in the chapter bar, without saying so. Should they follow it?                                                                                                                            | A: show the whole story, with a line saying so. B: show only the chosen chapters                               | **A.** Suggested default: build this. The owner may change it later. Part of a thread or an outline would mislead.                                                                                           |
| D-10 | Folded chapters are remembered in Text, but forgotten in Detail when the page reloads. Remember both?                                                                                                                                     | A: remember both on this device. B: as the prototype                                                           | **A.** Suggested default: build this. The owner may change it later.                                                                                                                                         |
| D-11 | New scenes from a Scrivener import always go in the last chapter. Where should they go?                                                                                                                                                   | A: the last chapter, named in the dialog. B: a chapter chosen in the dialog                                    | **A.** Suggested default: build this. The owner may change it later. B can follow if it is missed.                                                                                                           |
| D-12 | Count lets you type a number of words for a scene that has text, but the next edit of the text replaces it. Allow that?                                                                                                                   | A: only for scenes without text. B: as the prototype                                                           | **A.** Suggested default: build this. The owner may change it later.                                                                                                                                         |
| D-13 | In Count, choosing a chapter narrows the table, but the totals and target buttons still cover the whole book. Which should they follow?                                                                                                   | A: the whole book, clearly labelled. B: the chosen chapters                                                    | **A.** Suggested default: build this. The owner may change it later. The goal belongs to the book.                                                                                                           |
| D-14 | The prototype has plain faults: tag notes fail with several scenes open in Text, Web draws scenes in the wrong order after chapters move, ideas can be out of reach in a narrower window, and some messages are wrong. Fix them as we go? | A: fix each in its own commit with a test. B: copy them first and fix them later                               | **A.** Suggested default: build this. The owner may change it later. The wrong messages are "can't be undone" when clearing threads, the hub hint, and "new unplaced scenes" for an import that places them. |
| D-15 | Scenes on the wheel can't be put in a new order by dragging one wedge past another, only with Cmd+arrows. Add dragging?                                                                                                                   | A: keep to the keyboard for now. B: add dragging with the Wheel view                                           | **A.** Suggested default: build this. The owner may change it later. It matches the prototype. B is a good addition afterwards.                                                                              |
| D-16 | The scene list in Text has no right-click menu, and no Delete, U or Cmd+arrow keys, unlike the other views. Add them?                                                                                                                     | A: leave them out, because this view is for typing. B: add them for when the list, not the page, has the focus | **A.** Suggested default: build this. The owner may change it later. B is a good addition afterwards.                                                                                                        |

D-14 also covers two faults found while checking Scenes: a thread doesn't settle its Start and End when a scene leaves it, and clicking empty space clears the selection only at the very edge of the view.

# Building a view

Everything needed to move one view from the prototype into the app. Each view is a task of its own, done one at a time on `main`. Read [CLAUDE.md](../../CLAUDE.md), [architecture.md](architecture.md) and [quality.md](../quality.md) first. [progress.md](progress.md) says what is done.

## Steps for one view

1. **Read** the view's part of the prototype, using the map below. List what it shows, what can be done in it, which settings it remembers, and which panels it opens.
2. **Move the logic** that isn't about the screen into `src/model`: a trait if it is behaviour of a story, scene, thread or idea, or a plain function if it is a calculation. Its unit tests go in the same commit.
3. **Build the screen** in `src/features/<view>/`, as small components with a CSS Module beside them.
4. **Switch it on:** give the view its own component in [views.ts](../../src/features/views/views.ts). Nothing else should need to know which view is open. If the view needs something from the page, such as the chosen chapters, add it to `ViewProps` for every view.
5. **Test it** in the browser: its own `e2e/<view>.spec.ts`, and the same steps in both apps in `e2e/prototype.spec.ts`.
6. **Compare by eye** with the prototype: screenshots of both apps with the same story, in both looks, wide and narrow.
7. **Update** `progress.md`, then commit and push. Wait for the run to pass, then check that the live site shows that run's version number and that the view works there.

Large views take several commits, each of which passes on its own. Anything still missing is listed in `progress.md`.

## Done means

- The view meets its criteria in [acceptance.md](acceptance.md).
- Every function moved over has unit tests in the same commit, and is compared with the prototype where it has a counterpart there.
- Coverage limits still hold for `src/model`, `src/storage` and `src/state`.
- The view has browser tests for what a writer does in it, including undo.
- `e2e/looks.spec.ts` passes. It covers every view by itself, but measures only what is on screen, so extend it if the view hides much behind buttons.
- The same steps give the same exported file in both apps. Any difference is deliberate and written down.
- Formatting, lint, types, unit tests, coverage, unused code, build and browser tests all pass.
- One commit per push, and the version number of the last one is confirmed on the live site.

## Order, and what each view needs

| #   | View    | Brings with it                                                                                                                                                                | Builds on                             |
| --- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| 1   | Scenes  | Scene fields, tag editor, small rich note field, colour palette, stamps, Edit scene window, context menu, drag and drop of scenes, reveal and fold, tag filter, Clear filters | The frame                             |
| 2   | Text    | Rich text editor, notes on the text, tag notes, Scrivener import, Jotter, All notes, Find & replace, scene text panel                                                         | Scene fields, note field              |
| 3   | Wheel   | Wheel drawing (SVG), popups, manuscript matching, threads panel, Set up bar                                                                                                   | Text editor, scene text panel, import |
| 4   | Book    | Parts and chapters laid out as a book                                                                                                                                         | Tag filter, `structure.ts`            |
| 5   | Threads | `Thread` class                                                                                                                                                                | Scene fields, thread popup from Wheel |
| 6   | Tags    | Tag library screen and scan                                                                                                                                                   | Tag traits, which are done            |
| 7   | Count   | Goals and targets                                                                                                                                                             | `WordBudget`, which is done           |
| 8   | Staves  | Staves drawing (SVG)                                                                                                                                                          | Context menu, scene editor popup      |
| 9   | Ideas   | `Idea` class, sketch pad                                                                                                                                                      | `ideas.ts` (ink), which is done       |

A shared panel comes with the first view that needs it, and goes in a folder of its own under `src/features/` so that later views can use it. If a panel turns out to be large, move it in its own commits before the view.

## Where things are in the prototype

Line numbers are for `prototype/story-shape.html`, which never changes. Some lines are very long.

### Views

| View                    | Main functions                                                                                                                              |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Scenes, overview        | `FlowchartView` 3248–3437, `FlowchartChapterRow` 3113–3247, `FlowInsertDivider` 3438–3458                                                   |
| Scenes, detail          | `SceneView` 2548–2743, `InsertDivider` 2744–2776, `detailGroups` to `DetailUnplaced` 2508–2547, `useRevealScene` to `useStickTop` 2454–2507 |
| Scenes, list            | `SceneListViews` 8022–8184, `useDetailGeo` 7989–8021                                                                                        |
| Text                    | `TextView` 7260–7536                                                                                                                        |
| Wheel                   | `RingView` 3986–5142, `RingChaptersView` 5143–5160, geometry and labels 3459–3617                                                           |
| Book                    | `BookStructureView` 8472–8679                                                                                                               |
| Threads                 | `ThreadLibraryView` 8998–9423                                                                                                               |
| Tags                    | `TagsView` 2102–2375, `ArmButton` 2016–2037, `UnassignedRow` and `TagRowAnchor` 2074–2101                                                   |
| Count                   | `WordCountView` 7542–7596                                                                                                                   |
| Staves                  | `StavesView` 7597–7880                                                                                                                      |
| Ideas                   | `IdeasView` 9791–10233, `SketchPad` 9727–9790, `InkThumb` and `drawInkStroke` 9696–9726                                                     |
| How the page joins them | `PlotTool` 10234–11027. The view switches are near the end                                                                                  |

### Shared panels and parts

| Part                         | Functions                                                                                                                               | First needed by |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | --------------- |
| Scene fields and edit window | `CardFields` 1926–1975, `CardEditModal` 1976–2015, `ScenePanel` 6622–6669, `FloatingScenePanel` 6672–6789, `SceneEditorPopup` 7956–7984 | Scenes          |
| Tags on a scene              | `TagEditor` 1281–1319, `SceneTagRow` 2432–2453, filter 2376–2431                                                                        | Scenes          |
| Colours                      | `ActSelect` to `ColorDot` 1191–1243, `ColourWindow` 7074–7259, `TextColourButton` 5606–5646                                             | Scenes          |
| Stamps (stickers)            | `StickerBadges` and `StickerAdd` 2943–3005, `StickerTray` 3016–3098, click handling in `PlotTool` 10631–10675                           | Scenes          |
| Context menu, long press     | `longPress` and `ContextMenu` 7881–7955                                                                                                 | Scenes          |
| Rich note field              | `RichNoteField` 6279–6355, `NoteLinks` 6356–6394                                                                                        | Scenes          |
| Rich text editor             | `RichDraftEditor` 5851–6137, `pasteHtml` 5482–5518 (moved)                                                                              | Text            |
| Notes on the text            | `CritiqueMargin` 6398–6459, `useSceneNotes` 6505–6579, `AddNoteMenu` to `TagNoteCard` 5673–5834, `useNotesFilter` 5648–5664             | Text            |
| Jotter                       | `ScratchPad` 6140–6277                                                                                                                  | Text            |
| All notes, Find & replace    | `AllNotesPopup` 1707–1781, `TagReplaceBody` 1395–1457, `FindReplacePanel` 1458–1698                                                     | Text            |
| Scene text panel             | `SharedSceneText` 6887–7057, `SceneTextPanel` 3899–3985, `MultiSceneBody` 3815–3898, `TextFrame` 3757–3797, panel modes 3618–3738       | Text            |
| Scrivener import             | `ScrivenerImportModal` 5360–5449, `ImportMatchPanel` 5301–5359, `PlacementControl` 5252–5258                                            | Text            |
| Threads panel and popup      | `ThreadsPanelRow` to `ThreadEditPopup` 8185–8410                                                                                        | Wheel           |
| Set up bar, choosing tabs    | `SetupBar` 3099–3110, `TabsCustomiser` 9445–9491                                                                                        | Wheel           |

## What to reuse

- **The open story:** `useStory()` reads it, and `useProject().update((story) => story.moves.nudge(id, 1))` changes it. Undo, autosave and thread roles follow by themselves. See [project.ts](../../src/state/project.ts).
- **Settings on this device:** a `Setting` in [settings.ts](../../src/storage/settings.ts) with the prototype's own key, and the `useSetting` hook.
- **Story logic:** [story.ts](../../src/model/story.ts), [scene.ts](../../src/model/scene.ts) and the other classes list their traits. Look there before writing anything.
- **Screens:** `Button`, `Dialog`, `NameInput`, `HelpNote`, `Segments`, `DeleteButton`, `ContextMenu`, `useSecondClick`, `isTyping`, `usePopup` and `downloadText` in `src/ui`. `useTabDrag` in `src/features/chapters` shows drag to reorder.
- **What the page shares:** `useWorkspace()` in [workspace.ts](../../src/features/workspace/workspace.ts) has the scene in focus, the filters, and the windows. It keeps them from view to view. Put a view's own layout there too if it should be found as it was left.
- **An element that shows a scene:** spread `useSceneTarget()(id)` on it. That makes clicks focus the scene, place a picked stamp and choose what Colours recolours. `useChapterColour()(id)` gives the colour of a chapter, and `useShownColours()(card)` gives its colours as `--own` and `--own-edge`, and `useWorkspace().filters.dims(card)` says whether to dim it.
- **Opening things:** `sceneWindow.open(id)`, `colours.show("scene", id)`, and `scenesLayout.showInDetail(id, groupKey)`, which scrolls to a scene and rings it.
- **Scene parts:** the fields in `src/features/scene-fields`, `SceneTags` and `TagFilterBar` in `tags`, `StampBadges` and `StampMenu` in `stamps`.
- **Choosing and dragging scenes:** `useSceneSelection`, `useSceneDrag` and `InsertPoint` in `src/features/scenes`. Move them to a shared folder when a second view needs them.
- **Threads:** `story.threads.all()` gives each `Thread` with its scenes in order. `useThreadColours()` gives their colours, and `ThreadWindow` in `src/features/thread-window` edits one thread.
- **Tags:** `TagChip` shows a tag in its colour, and `AnchorField` edits the passage it stands on. `tagScan.ts` reads what `story.tagSearch.inStory()` found. `TagLibraryDialog` opens the library over any view.
- **Fields inside a dialog:** Escape in a field or popup must call `preventDefault`, or the dialog closes too. `NameInput`, `AnchorField` and `usePopup` do. Keys on `window` that act on scenes check `isDialogOpen`.
- **A view that always shows the whole story:** `WholeBookNote` in `src/features/chapters` says so when some chapters are chosen. Text of its own can go inside it.
- **Which scenes count:** `useWorkspace().wordCount` has "Include unplaced", for the word meter and Count.
- **How strong a thread is in a scene:** `story.intensities` sets and shifts it, and `story.threads.takeOut` takes several scenes out of their threads at once.
- **Rich text:** in `src/editor`, `usePage`, `Page` and `PageToolbar` for a scene's text (Tiptap), and `RichField` for notes. Everything that uses `execCommand` is in `commands.ts` there. `toolsFor` gives the toolbar and Colours the same tools for both. A new field needs `richTextProps`, so that Colours can find it.
- **Dragging:** `useDragged` and `useDropPlace` in `src/features/book` use Pragmatic drag and drop. Move them to a shared folder when a second view needs them. `MoveButton` there gives the same moves to the keyboard and to touch.
- **Small windows:** `useCorner` for a window that only moves, `useDrag` and `windowBox.ts` for one that is resized too. Add the window to [Windows.tsx](../../src/features/workspace/Windows.tsx), or put it in a `Layer` if only one view opens it.
- **A view with columns that scroll by themselves:** put `data-fill-window` on it, and the page stays as tall as the window. What sticks below the page's header uses `--header-height`.
- **Looks:** the CSS variables in [theme.css](../../src/theme/theme.css). `useLook().shown(colour)` gives the version to show of a colour that the writer chose.
- **Test stories:** `card()`, `emptyStory`, `fullStory` (uses every field and section) and `randomStory(seed)` in [stories.ts](../../src/testing/stories.ts).
- **Browser tests:** `exported`, `importStory`, `withoutIds`, `withoutVersion` and `PROTOTYPE` in [helpers.ts](../../e2e/helpers.ts).
- **Comparing functions:** [prototype.test.ts](../../src/testing/prototype.test.ts) runs the prototype's own functions. When a function became a trait, [oldNames.ts](../../src/testing/oldNames.ts) gives it back its old name and shape.

## From `createElement` to JSX

The prototype is compiled output: `React.createElement("div", { style: {…} }, …)`. There is no converter in the repository. Rewrite by hand, because a direct translation would keep the inline styles and nesting that this rebuild replaces.

1. Copy the function's outline: its state, its effects and what each handler does.
2. Name the parts of the screen and make each a component. Large functions such as `RingView` need many.
3. Turn state changes into calls to traits, and repeated effects into hooks.
4. Turn styles into a CSS Module that uses the theme's variables. Keep an inline style only for a value known at run time, such as a position.
5. Use the right element: a `button` for anything that is clicked, a `label` for every field, `dialog` for dialogs, SVG for drawings.

## Traps

- **Globals that change.** `DRAG_CARD` 497, `PENDING_NOTE` 1699, `LOOK` 2778, `FRESH_NOTE` 6278, `SHARED_SEL` 6581, `FLOAT_Z` 6670, `COLOUR_CTX` 337 and `window.__ssPendingScene` pass values between components. Use props, context or the store.
- **Events on `window`.** `ss-select-scene`, `ss-select-note`, `ss-clear-filters`, `ss-reset-windows`, `ss-note` and `ss-tag-types` do the same job. Replace them too.
- **The patched `React.createElement`** (2878 onwards) rewrites colours in the neon look, so the code you read shows only the paper colours. `...LOOK === "neon" ? {…}` marks the exceptions.
- **Looks never change the layout.** The prototype's neon look changes fonts, capitals and spacing. Leave that out.
- **`document.execCommand`** is deprecated but does the rich text editing. Keep it behind one interface in `src/editor`. Test selection, paste and undo in the browser, not in jsdom.
- **HTML in stories.** Drafts and notes may hold HTML. Everything read from a file is cleaned in `openStory`. Clean anything that is pasted or typed too, before showing it as HTML.
- **The save format.** New files say `FormatVersion` 2, which escapes special characters fully. Files without it are read the old way. Don't change what a version means: add a new one, and keep reading the old ones.
- **Data for views that aren't here yet.** Change only the fields that the view is about, through traits, so that everything else in the story is kept. `fullStory` in a browser test shows whether it is.
- **Undo groups** changes that are less than 700 ms apart. A browser test that checks undo after quick steps has to wait between them.
- **Keys on typing.** Undo keys on the page are ignored in text fields, which have their own undo.

## Known differences from the prototype

- Neon keeps the paper look's font, sizes and spacing.
- Menus close on a click elsewhere or Escape, not two seconds after the pointer leaves.
- Removing a part that has a note asks in a dialog of the app, not of the browser.
- About doesn't show a date. The version is in the corner of the page.
- Scene list and Overview: double-click in the list, Enter and "Open" show the Edit scene window, where the prototype had a separate popup.
- Keys never act on the selected scenes while a formatted note is being typed in. In the prototype, Backspace in a note deleted them.
- The arrows in the Edit scene window are always there, not only in some views.
- Text and Highlight in Colours work in notes. In the prototype they worked only in the main text editor.
- Dropping a scene on the "No chapter" header takes it out of its chapter at every width. In the prototype's narrow layout it kept its chapter.
- Unplaced scenes have one column of their own in the Overview, always in sight when there is room. The prototype had an "Unplaced" part in every chapter's column. A scene that is dropped there keeps its chapter.
- In a narrow Detail, unplaced scenes are together after the last chapter. The prototype had them at the end of each chapter.
- In the Unplaced column, scenes are in the order of their chapters, also when the file lists them otherwise.
- The words of an Aa stamp are asked in a dialog of the app, and Cancel adds no stamp.
- Enter in the thread name field adds the thread, and a scene can't be added to the same thread twice.
- Detail scrolls to a scene opened from the Overview once, not again each time Detail is opened.
- Chapters folded in the Detail of Scenes stay folded after the page reloads.
- A click on any empty space in Scenes clears the selection. In the prototype only the edge of the view did.
- The selected scenes stay selected in the next view. Keys, the menu and Colours act only on those that the chosen chapters show.
- Deleting a note whose highlight has another inside it leaves the inner highlight whole. The prototype left a stray end tag.
- Taking a scene out of a thread settles Start, Step and End again in the thread's other scenes.
- In the list of Text, each chapter has one heading, with its unplaced scenes last. The prototype listed all unplaced scenes at the end, under headings of their own. Chapters without scenes have a heading too, so that one can be added.
- "Import text" leaves a scene alone when its heading has nothing under it, where the prototype emptied the scene. Imported and typed text always keeps its paragraphs.
- Undo from the keyboard while writing undoes what was written on the page. The Undo button undoes the story, as before.
- The edge of the list in Text also moves with the arrow keys.
- One highlight can be inside or across another. Deleting a note takes off only its own.
- Find & replace also searches chapter and part titles, the notes of chapters, parts and the book, and ideas (D-5). It says "Scene summaries" and "Scene text" where the prototype said "Scene text" and "Scene drafts".
- When Find & replace makes two threads one, the thread that stays also keeps a colour that was worked out from its name.
- Every floating window comes to the front when it is clicked, and also when it gets the focus with the keyboard. In the prototype only the Jotter and Edit scene did.
- Find & replace and the scene text panel never lie over the view. The view gets narrower or shorter, and in a window less than 800 pixels wide both go below it.
- Find & replace can be made wider at the right too. The sizes of the scene text panel are kept in pixels, under names of their own, so the sizes from the prototype don't carry over.
- The scene text panel has no Layout menu. Its Lock and Move buttons do the same, and unlocking every view comes with Reset layout in Set up. Pressing Scene text brings back a panel that was slid out.
- Find & replace at the bottom of the screen has no Collapse button. It can be made smaller, moved or closed.
- A click on a note also scrolls to its passage. In the prototype it only marked it.
- In Book, removing a part leaves the order of the chapters alone. The prototype also put the chapters of a part together if they were spread out in the book.
- In Book, each chapter has a "⋯" button and each band's "⋮⋮" opens a menu, for moving without a mouse.
- Kept as it was: deleting a scene doesn't change the Start and End roles of the other scenes.
- Details of scenes on the wheel are in a pile beside it, not next to each scene. Titles on the outer track are straight, not curved.
- On the wheel, the arrow keys move the keyboard focus with the selection, and Return opens the scene in focus. A scene without a title says "Untitled".
- Opening Threads doesn't change the story. The prototype gave every thread its row in the file as soon as it was opened. Here that happens when a thread is added.
- In Web, scenes follow the order of the story also after chapters have moved, and the label of a dot where threads meet gives the scene's place in each of them.
- A tag filter dims scenes in Threads too, and says that it is on.
- A thread's window also opens from the ✎ button in the list, and with Return on the thread's name in a row or in Web. A name that is taken is refused with a message in the window or dialog.
- "Clear Threads…" says that Undo brings threads back. Clearing hubs and links also clears the threads' colours, rows and resolved marks, and notes on passages no longer name a thread.
- In Tags, scenes are listed and numbered in story order, with unplaced scenes last. The prototype used the order of the file.
- Merging a tag asks for a second click (D-8).
- A scene opened from the library over another view closes the library, so that Edit scene can be seen. In the prototype it opened behind the library. The library opens again at the same tag.
- Kept as it was: changing what a reference means in a scene doesn't take away the tag that an earlier choice gave it.
- The words of a scene with text can't be typed over, in Count or anywhere else (D-12). A count that was typed over the text in the prototype stays until the text is changed.
- In Count, a line says that the totals and targets are for the whole book while chapters are chosen (D-13). Scenes without a chapter say "No chapter", where the prototype left the column empty.
- "Clear all targets" changes nothing when no scene has a target, so there is nothing to undo.
- In Staves, Up and Down move the note that has the focus, or every chosen note when it is one of them. Return opens its scene and Space chooses it.
- In Staves, Delete and the menu leave alone the chosen notes of chapters that don't show. In the prototype they were removed too.
- In Staves, a note's details say Start, Step or End, as everywhere else, where the prototype said "setup", "step" or "payoff". They also show while the note has the keyboard focus. A tag filter dims notes.
- The tip in Staves about dragging notes comes with the other tips, in Set up.
- In Staves, names and chapter titles that are too long end in dots. In the prototype chapter titles ran into each other, and long names were cut off at the left.
- In Staves, muting a thread works at once, also while it plays, and the music stops when other scenes show. In the prototype a thread played on until the next Play, and the moving line was at the wrong scenes.
- In Ideas, a card that is dragged stays visible outside the board, and the Sketch panel hides the scenes that are under it, so that nothing can be dropped on them by accident.
- In Ideas, right-click, press-and-hold and "Use" in the Sketch panel open a menu that makes a scene of an idea, adds it to one, or parks it. The prototype could only do that by dragging.
- In Ideas, scenes are listed in story order. The prototype used the order of the file.
- In Ideas, what happened, such as "2 ideas merged", is said above the board. In the prototype the Sketch panel covered it.
- Tidy up and Shuffle always use the whole free board. When pressed in Grid, the prototype used only its left half.
- An idea's words go into a scene's summary as plain words, in a paragraph of their own when the summary has formatting.
- A full sketch says "Undo or clear some of it". The prototype also said "erase", but erasing adds to a sketch.
- While a pencil draws on a sketch, a finger or hand on the screen adds nothing to its stroke.
- In Ideas, the board grows to hold every card, also in a window smaller than the one it was made in, and Grid is as wide as its columns. In the prototype such cards were out of reach. When the board is full, Tidy up goes on below it, where the prototype put the remaining cards on top of each other.

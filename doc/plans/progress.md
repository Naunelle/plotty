# Progress

Where the rebuild stands. The plan is in [architecture.md](architecture.md).

## Done

- Vite+ project, development script and publishing to GitHub Pages
- Story logic moved from the prototype and compared with it
- Quality tools: strict linting, unit tests, coverage limits, unused code, CodeQL, Dependabot updates and security alerts
- The save format as a list of codecs: one per section, scene field and kind of tag
- Classes composed of traits:
  - **Story:** scene order, scene moves, chapters, parts, starter scenes, book outline, tag library, tag links, tag references, tag search, tag replacement, thread book, intensities, word budget, manuscript import
  - **Scene:** title, draft, tags, passage notes, stickers
  - **Chapter:** title
  - **Part:** name, chapters
  - **Tag:** names
  - **Thread:** scenes in order, each called Start, Step or End
- The store for the open story: undo and redo, its file, and autosave
- App frame: view tabs, title, import and export, start over, autosave settings and recovery, chapters and parts, word meter, help, and the paper and neon looks, with browser tests
- **Scenes view**, live: Overview, and Detail as cards or a list, with browser tests that also compare its exports with the prototype's
- **Book view**, live since 0.1.70: the outline of parts and chapters, with dragging, keys and menus, and browser tests that also compare its export with the prototype's
- **Threads view**, live since 0.1.80: Swimlanes and Web, adding and clearing threads, and the window for one thread, with browser tests that also compare its exports with the prototype's
- **Tags view**, live since 0.1.89: the library by tag, by reference and by names without a tag, scanning the text, and the same library over other views from the tag filter, with browser tests that also compare its exports with the prototype's
- **Count view**, live since 0.1.92: totals, the goal, words and targets for each scene and for all at once, and a chart of the pace, with browser tests that also compare its exports with the prototype's
- **Staves view**, live since 0.1.95: threads as staves with their notes, intensity by dragging and with the keys, the overall energy, and playing it, with browser tests that also compare its export with the prototype's
- **Ideas view**, live since 0.1.102: the board in Free and Grid, merging, pairing and the burst, parked and used ideas, turning ideas into scenes, and the Sketch panel, with browser tests that also compare its export with the prototype's
- Shared panels, for every view: scene fields, Edit scene window, Colours window, Stamps window, tags on a scene, tag filter, Clear filters, context menu, small rich note field
- A version number that goes up with every published build, shown in the bottom right corner of the page

## Next

What each view has to do is in [acceptance.md](acceptance.md).

Every view is live. In progress: Wheel. Its first group is done, and what comes next is under "Wheel is being built".

Missing features come first. Improving or replacing parts that already work comes later.

1. Views, each as a task of its own, following [views.md](views.md), one after the other: only the rest of Wheel is left

## Ready for Wheel

- **Selected scenes** are kept from view to view, in `useWorkspace().selection`. `useSceneSelection` adds the clicks, keys and menu.
- **Colours** recolours every selected scene.
- **`TagFilterNote`** says above a view that a tag filter is on.
- **`useClearable`** holds a filter of the view's own, such as locked threads, which "Clear filters" resets.

## Wheel is being built

The first group is live: seeing, selecting and opening scenes, with their details, stamps, filters and the Rotate slider. `WheelScene` is any scene on the wheel, `RingScene` and `TrackScene` say how each kind looks, and `useWheelKeys` has the wheel's own keys.

- **Next, in the order of the [prompt](../prompts/2026-12-28_001_wheel.md):** changing the story on the wheel (dragging, the track's "+", the message after deleting, turning by swipe or twist), then the hub, threads, wheels by chapter, and Set up with tips.
- **Drag grips** come with dragging, so that nothing looks draggable before it is.

- **The window for one thread** is ready in `src/features/thread-window`, shared with Threads. `ThreadWindow` takes the thread's name and how to list its scenes: `EditableScenes` or `ReadableScenes`. The panel beside the wheel is still to be built.

## Threads is built

What is left is trying Web by hand, and checking that a resolved thread moves to Resolved in the Wheel's panel when that is built, as noted in [acceptance.md](acceptance.md). `threadWeb.ts` places the lines and dots of Web, and `ThreadBook` has every change to threads.

## Ideas is built

`IdeaBoard` has every change to ideas, `ideaPlaces.ts` and `ideaLayouts.ts` say where cards lie, and `Sketched` keeps the drawing. A new way to lay out the board is one more `BoardLayout`. What is left is trying it by hand, above all drawing with a pencil on a tablet, as noted in [acceptance.md](acceptance.md).

## Text is built

Everything is live since 0.1.49. What is left is trying it by hand, as noted in [acceptance.md](acceptance.md). The page uses Tiptap 3.35.3 (`src/editor`).

- **Notes on the text** are beside the page: on passages, threads and tags, with Detect tags and the filters. `useNoteTools` adds them, and `src/editor/passages.ts` shows their highlights.
- **Several selected scenes** are shown one after another (`ScenesText`), in the same frame as one scene (`TextFrame`).
- **Find & replace** opens from every view. What it searches is a list in `src/model/storySearch.ts`. A new kind of text needs only an entry there.
- **Jotter** opens from every view. The notes it writes are in `src/model/storyNotes.ts`. The Jotter button on chapter wheels comes with Wheel.
- **The scene text panel** (`TextPanel`) shows the scene in focus, or the selected scenes, beside every view but Text and Ideas. It and Find & replace are both a `Dock` (`src/features/docks`), and `useDockRoom` gives a dock its column or row beside the view.
- **Scrivener import** is live from Start Over and from Text. "Match on the wheel" comes with Wheel.
- **All notes** is live. Choosing a note opens its scene's text with the note selected.

These parts of Wheel need parts of Text: matching imported scenes on the wheel (Scrivener import), reading scene text beside the wheel and from a thread's window, and setting how that text opens (scene text panel).

## Not in the frame yet

These buttons of the original arrive with the first view that needs them: Set up (including choosing which tabs show).

## Not in the shared panels yet

- **Tag filter:** it is complete. A new view that dims scenes shows `TagFilterNote` above them, which says that a tag filter is on.
- **Reset layout** comes with Set up.

## Open questions

- None

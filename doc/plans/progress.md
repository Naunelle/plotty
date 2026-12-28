# Progress

Where the rebuild stands. The plan is in [architecture.md](architecture.md).

## Done

- Vite+ project, development script and publishing to GitHub Pages
- Story logic moved from the prototype and compared with it
- Quality tools: strict linting, unit tests, coverage limits, unused code, CodeQL, Dependabot updates and security alerts
- The save format as a list of codecs: one per section, scene field and kind of tag
- Classes composed of traits:
  - **Story:** scene order, scene moves, chapters, parts, starter scenes, tag library, tag links, tag references, tag search, tag replacement, thread book, word budget, manuscript import
  - **Scene:** title, draft, tags, passage notes, stickers
  - **Chapter:** title
  - **Part:** name, chapters
  - **Tag:** names
- The store for the open story: undo and redo, its file, and autosave
- App frame: view tabs, title, import and export, start over, autosave settings and recovery, chapters and parts, word meter, help, and the paper and neon looks, with browser tests
- **Scenes view**, live: Overview, and Detail as cards or a list, with browser tests that also compare its exports with the prototype's
- Shared panels, for every view: scene fields, Edit scene window, Colours window, Stamps window, tags on a scene, tag filter, Clear filters, context menu, small rich note field
- A version number that goes up with every published build, shown in the bottom right corner of the page

## Next

What each view has to do is in [acceptance.md](acceptance.md).

In progress: Wheel (claimed by Codex). Text is set aside until Wheel is live.

Missing features come first. Improving or replacing parts that already work comes later.

1. Views, each as a task of its own, following [views.md](views.md), in this order: Wheel, Text, Book, Threads, Tags, Count, Staves, Ideas
2. Classes that come with the view that needs their behaviour: Thread with Threads, Idea with Ideas

## Ready for Wheel

- **Selected scenes** are kept from view to view, in `useWorkspace().selection`. `useSceneSelection` adds the clicks, keys and menu.
- **Colours** recolours every selected scene.
- **`TagFilterNote`** says above a view that a tag filter is on.
- **`useClearable`** holds a filter of the view's own, such as locked threads, which "Clear filters" resets.

## Text is set aside

The view still says that it hasn't moved yet. Its editor will use Tiptap 3.35.3, which passed its tests.

The start of the editor is in a Git stash in the main checkout, named "Text: Tiptap editor, set aside for the Wheel". It isn't on GitHub. It holds the packages, curly quotes and dashes, turning saved text into HTML for the page, and `src/editor/NOTES.md` with what was decided and what is left. Bring it back with `git stash apply`, then run `npm install`.

- **Done, with unit tests but no screens:** adding, changing and deleting notes on the text, moving them between threads, taking a note's highlight out of a draft, comments on thread and tag links, the kinds of notes and their filters, finding a scene's new tags, and finding tags by part of a name.
- **Left, and doesn't need the editor:** Find & replace, Jotter, and the view's scene list and layout.
- **Scrivener import** is live from Start Over. Its button for a story that already has scenes comes with the view, and so do the browser tests for matching scenes.
- **All notes** is live. Until the scene text panel is here, choosing a note opens the Edit scene window, without selecting the note.
- **Left, and needs the editor:** the editor itself, highlighting a passage for a note, the notes column beside the text, several scenes' texts at once, and the scene text panel.

These parts of Wheel need parts of Text: matching imported scenes on the wheel (Scrivener import), reading scene text beside the wheel and from a thread's window, and setting how that text opens (scene text panel). The Jotter button on chapter wheels needs the Jotter, which can be built without the editor.

## Not in the frame yet

These buttons of the original arrive with the first view that needs them: Set up (including choosing which tabs show), Find & replace, Jotter and Scene text.

## Not in the shared panels yet

- **Tag filter:** "Library…" and "Scan text for tags…" come with Tags. A new view that dims scenes shows `TagFilterNote` above them, which says that a tag filter is on.
- **Colours:** recolouring ideas comes with Ideas, and choosing a chapter by its place in the book with Book.
- **Windows:** a click doesn't bring a window to the front. That comes with the Jotter, when there are more of them.
- **Reset layout** comes with Set up.

## Open questions

- None

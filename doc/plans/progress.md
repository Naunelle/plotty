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
- A version number that goes up with every published build, shown in the bottom right corner of the page

## Next

1. Views, each as a task of its own, following [views.md](views.md), in this order: Scenes, Text, Wheel, Book, Threads, Tags, Count, Staves, Ideas
2. Classes that come with the view that needs their behaviour: Thread with Threads, Idea with Ideas

## Not in the frame yet

These buttons of the original arrive with the first view that needs them: Colours, Set up (including choosing which tabs show), Clear filters, All notes, Find & replace, Jotter, Stamps, Edit scene, Scene text, and starting over from a Scrivener import.

## Open questions

- None

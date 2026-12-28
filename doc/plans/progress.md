# Progress

Where the rebuild stands. The plan is in [architecture.md](architecture.md).

## Done

- Vite+ project, development script and publishing to GitHub Pages
- Story logic moved from the prototype and compared with it
- Quality tools: strict linting, unit tests, coverage limits, unused code, CodeQL, Dependabot
- The save format as a list of codecs: one per section, scene field and kind of tag
- Classes composed of traits:
  - **Story:** scene order, scene moves, starter scenes, tag library, tag links, tag references, tag search, tag replacement, thread book, word budget, manuscript import
  - **Scene:** title, draft, tags, passage notes, stickers
  - **Tag:** names

## In progress

- App frame: tabs, open, save, autosave, undo, and the paper and neon looks. The story gains traits for chapters and parts here, because this is where the prototype keeps that behaviour.

## Next

- Views, in this order: Scenes, Text, Wheel, Book, Threads, Tags, Count, Staves, Ideas
- Classes that come with the view that needs their behaviour: Chapter and Part with the frame, Thread with Threads, Idea with Ideas

## Open questions

- None

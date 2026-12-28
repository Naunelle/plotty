# Architecture

Status: **Agreed** on 28 December 2026. This describes the target, not everything here is built yet.

## Layers

Each layer uses only the ones below it.

1. **Screens**: `src/features` (one folder per view), `src/editor`, `src/ui`
2. **State**: `src/state`, the open story
3. **Storage**: `src/storage`, reading and writing stories and preferences
4. **Model**: `src/model`, types and story logic, with no React and no browser APIs

## Decisions

- **Libraries:** React is the only runtime library. It was chosen because the prototype is already built on it, so its behaviour carries over. Screens use standard HTML elements, with SVG for the wheel and staves.
- **Styling:** CSS stylesheets (CSS Modules) sit beside their components. The paper and neon looks are two sets of CSS variables. Nothing patches React.
- **State:** one store holds the open story, with undo and redo. Screens change the story only through it.
- **Story files:** Markdown. New files carry a format version. Existing files must keep opening.
- **Rich text editor:** it sits behind its own interface, because it relies on the deprecated `document.execCommand`.
- **Tests:** model and storage are compared with the prototype. Each view gets a browser test before it goes live.
- **Hosting:** static files on GitHub Pages, with no back end.

## Order of work

1. Model and storage, compared with the prototype. Fixes to the save format follow as a separate step.
2. The frame: the story store, tabs, open, save, autosave and restore, and the two looks.
3. The views, one at a time: Scenes, Text, Wheel, Book, Threads, Tags, Count, Staves, Ideas. Shared panels arrive with the first view that needs them.

Until a view has moved, the app says so plainly. Opening and saving a story never loses data that belongs to a view that hasn't moved yet.

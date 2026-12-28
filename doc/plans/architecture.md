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

## Traits

Behaviour is built by composing small traits instead of special cases or feature flags. What a trait is depends on the layer:

- **Model:** a small structural interface, such as "has tags", "has an order" or "has a word count", plus pure functions that work on anything matching it. Story data stays plain and immutable, because undo and saving depend on that, so the story holds no class instances.
- **Storage:** each section of the story file is a codec with a name, a read and a write. The reader and writer loop over a list of codecs. Kinds of tag work the same way.
- **Screens:** hooks and small shared components, such as selection, drag to reorder, reveal a scene and filter by tag. Each view is an entry in one typed list, giving its id, label, component and the panels it composes. The main page only loops over that list and never checks which view is open.
- **Looks:** paper and neon are two sets of CSS values, not branches in components.

This doesn't cover ordinary conditions on story data, such as whether a scene is placed, or early returns when data is missing.

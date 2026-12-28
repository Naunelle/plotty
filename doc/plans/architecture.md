# Architecture

Status: **Agreed** on 28 December 2026. This describes the target, not everything here is built yet.

## Layers

Each layer uses only the ones below it.

1. **Screens**: `src/features` (one folder per view), `src/editor`, `src/ui`
2. **State**: `src/state`, the open story
3. **Storage**: `src/storage`, reading and writing stories and preferences
4. **Model**: `src/model`, types and story logic, with no React and no browser APIs

## Decisions

- **Libraries:** the app is built on React, because the prototype already is, so its behaviour carries over. Free, maintained components are added where they save writing our own, as described under "Reusing components". They are listed there. Screens use standard HTML elements, with SVG for the wheel and staves.
- **Styling:** CSS stylesheets (CSS Modules) sit beside their components. The paper and neon looks are two sets of CSS variables. Nothing patches React.
- **State:** one store holds the open story, with undo and redo. Screens change the story only through it.
- **Story files:** Markdown. New files carry a format version. Existing files must keep opening.
- **Rich text editor:** a scene's text is written in [Tiptap](https://tiptap.dev), without its paid extensions. The rest of the app knows only `TextTools`, which the toolbar and Colours use, so an editor can be replaced. The small note field still relies on the deprecated `document.execCommand`, and can move to Tiptap later.
- **Tests:** model and storage are compared with the prototype. Each view gets a browser test before it goes live.
- **Hosting:** static files on GitHub Pages, with no back end.

## Reusing components

We don't re-implement components that are easy to get for free. This covers general-purpose parts, such as a text editor. Code that is specific to Plotty stays ours.

Before building a general-purpose component:

1. Use what the browser provides, if that is enough.
2. Otherwise look for a free component that is maintained. Check its licence, size, accessibility, and fit with React and strict TypeScript. It must also keep the layout the same in every look, and open and save existing stories without losing anything.
3. Write our own only when nothing fits, and note why in the file.

Parts that already work aren't replaced just to follow this rule.

Wheel uses native SVG paths and text with browser pointer and keyboard events. The prototype already computes variable angles, radial wrapping and circular hit positions. [visx shape](https://visx.airbnb.tech/docs/shape) 4.0.0 can draw arcs but leaves those calculations to us. [Motion](https://motion.dev/docs/react-reduce-bundle-size) 15.0.3 supports gestures but still needs our angular mapping for touch and keys. Both are MIT and support React 19. Direct positioning adds no library bytes and no animated transitions, including under reduced motion. Edits go through the story store.

Book drags chapters and parts with [Pragmatic drag and drop](https://atlassian.design/components/pragmatic-drag-and-drop/) 4.0.2, by Atlassian (Apache 2.0). It adds about 7 kB compressed. It uses the browser's own dragging, handles places inside places, and draws nothing, so it can't change the layout. [dnd kit](https://dndkit.com)'s React package (MIT) adds about 35 kB and is still at 0.5. The keys and the menu are ours, because what a step means in a book is specific to Plotty. Scenes and the chapter tabs still have their own dragging.

## Order of work

1. Model and storage, compared with the prototype. Fixes to the save format follow as a separate step.
2. The frame: the story store, tabs, open, save, autosave and restore, and the two looks.
3. The views, one at a time: Scenes, Text, Wheel, Book, Threads, Tags, Count, Staves, Ideas. Shared panels arrive with the first view that needs them.

Until a view has moved, the app says so plainly. Opening and saving a story never loses data that belongs to a view that hasn't moved yet.

## Traits

Classes exist only to compose traits and to configure them. Behaviour lives in the traits. There are no special cases or feature flags: configuration supplies values and strategies, such as limits, labels, palettes and comparison functions, never booleans that switch behaviour.

- **Entity:** the base of every domain class. It holds plain, read-only `data`, and `with(patch)` returns a new instance. Nothing changes in place.
- **Trait:** a small class that declares only the fields it needs and works on any entity that has them. Its configuration is passed to its constructor.
- **Domain class:** lists its traits, as named fields, with their configuration. `scene.title.rename("Storm")` returns a new `Scene`. Behaviour that spans several items, such as moving a scene or merging tags, belongs to traits of `Story`.
- **Plain data at the edges:** the undo history, autosave and story files hold only `data`, never class instances. Items that didn't change keep the same data object, so React doesn't redraw them.
- **Storage:** each section of the story file is a codec with a name, a read and a write. The reader and writer loop over a list of codecs. Kinds of tag work the same way.
- **Screens:** React components stay functions, because hooks need that, and hooks are their traits: selection, drag to reorder, reveal a scene, filter by tag. Each view is an entry in one typed list, giving its id, label, component and the panels it composes. The main page only loops over that list and never checks which view is open.
- **Looks:** paper and neon are two sets of CSS values, not branches in components. A look sets only colours and effects such as shadows, so changing it never moves anything. This differs from the prototype on purpose: its neon look also changed the font, letter spacing and capitals, which shifted the whole page.

This doesn't cover ordinary conditions on story data, such as whether a scene is placed, or early returns when data is missing.

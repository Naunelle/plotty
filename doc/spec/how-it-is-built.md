# How it is built

The other pages say what the app does. This one says what it is made with. It is kept apart so that a tool can be replaced without changing what the app does.

Nothing here has been installed or tried in the new app yet. The facts about each tool come from its own documentation and its published package, read on 28 December 2026. Check them again before installing.

## Decided

The owner agreed to these.

- **TypeScript.** The [story file](story-file.md) is TypeScript too, so the app and the file share the same types.
- **Contracts.** The rules of the story data are written down and checked by the computer, in the three ways below.

### The rules of the story

A rule holds for every story, whatever the author does. These are the first ones, and each part of the [story model](story-model.md) adds its own:

- Deleting a tag never deletes a scene, and deleting a scene never deletes a tag or an idea.
- Every scene belongs to exactly one chapter that exists.
- Every link joins two things that exist, and a scene is linked to a tag at most once.
- Every [intensity](story-model.md#the-range-of-an-intensity) is within the range and on a step.
- Moving scenes or chapters loses nothing and doubles nothing.
- The places of scenes on the wheel never overlap, and follow the story order.
- Undo and then redo gives exactly the same story.
- Saving, loading and saving again gives the same file.

### Three ways to check them

| Way                                                                                                                   | When                                                       | What it does                                                                                                                                                                                                                             |
| --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Property-based tests,** with [fast-check](https://fast-check.dev/docs/introduction/what-is-property-based-testing/) | While building, on every change to the code                | Makes many stories at random, does [random series of actions](https://fast-check.dev/docs/advanced/model-based-testing/) to them, and checks the rules after each. When one breaks, it looks for the smallest story that still breaks it |
| **[Zod](https://zod.dev/)**                                                                                           | Whenever a story comes in, from a file or from the browser | Checks that the data has the right shape. It finds the mistakes, and the app then deals with each as [Story file](story-file.md#files-with-mistakes) says, so one mistake doesn't refuse the whole story                                 |
| **Small checks in key functions**                                                                                     | While the app runs                                         | Check what a function is given and what it returns. When one fails, the change isn't made, the story stays as it was, and a message says so                                                                                              |

This tests the rules on many examples. It doesn't prove them.

**Why not Rattle?** It is a language by Anthropic that proves that code keeps its contracts. It was considered and advised against: according to [press](https://thenewstack.io/anthropic-rattle-verified-language/) [reports](https://thenextweb.com/news/anthropic-rattle-programming-language-formal-verification), it only makes Linux programs, not web pages, and is a research preview that isn't maintained.

## Recommended

The owner asked for popular, well-designed components to reuse, so that the app is built faster. These are recommendations, and [not confirmed](open-questions.md#still-open) one by one. There is one for each job. All are free, work with React 19, and leave the look to a style sheet, as [skins](appearance.md#skins) need.

### The base

| Job                                     | Use                                   | Why                                                                                                                                                                                                          |
| --------------------------------------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Building the screen                     | [React](https://react.dev/)           | Most of the components below are made for it                                                                                                                                                                 |
| Building, checking and testing the code | [Vite+](https://viteplus.dev/)        | One tool for all three. The current app uses it                                                                                                                                                              |
| Skins                                   | Plain style sheets                    | A skin is only a style sheet, so nothing more is needed                                                                                                                                                      |
| Remembering the story                   | The browser's own database, IndexedDB | The simpler store, `localStorage`, holds [at most 5 MiB](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria), which a long story with older copies could pass |
| Testing in real browsers                | [Playwright](https://playwright.dev/) | Drives each screen as an author would. The current app uses it                                                                                                                                               |

### Components

| Job                                                                            | Use                                                                                                                                     | Licence    | Last release  | Why this one                                                                                                                                                                                                                                                                                                        |
| ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Writing the précis and the main text                                           | [Tiptap](https://tiptap.dev/docs/editor/getting-started/overview) 3.35                                                                  | MIT        | December 2026 | It has no look of its own, and the current app already uses it. Its paid extensions aren't needed                                                                                                                                                                                                                   |
| The [Ideas](ideas.md) map                                                      | [React Flow](https://reactflow.dev/) 13.1                                                                                               | MIT        | December 2026 | Cards that can be dragged, links with labels, a small map and snapping to a grid are all there. Cards can be [moved with the arrow keys](https://reactflow.dev/learn/advanced-use/accessibility), and [linked by two taps](https://reactflow.dev/examples/interaction/touch-device) on a touch screen               |
| Dragging scenes and chapters in lists and columns                              | [dnd kit](https://dndkit.com/react/quickstart), the package `@dnd-kit/react` 0.5                                                        | MIT        | December 2026 | It doesn't use the browser's own dragging, which [isn't reliable by touch](common-rules.md#touch). A finger drags [after a short hold](https://dndkit.com/extend/sensors/pointer-sensor), and [keys](https://dndkit.com/extend/sensors/keyboard-sensor) work from the start                                         |
| Menus, dialogs, lists to choose from, fields and the colour picker             | [React Aria Components](https://react-aria.adobe.com/) 1.23, by Adobe                                                                   | Apache 2.0 | December 2026 | A [menu](https://react-aria.adobe.com/Menu) opens by right click, long press or keys, as the [scene menu](shared-windows.md#scene-menu) must. It has a [colour picker](https://react-aria.adobe.com/ColorPicker), and is [tested with screen readers](https://react-aria.adobe.com/quality) on computers and phones |
| The shapes of the [Wheel](wheel.md) and the lines of [Intensity](intensity.md) | [d3-shape](https://d3js.org/d3-shape) 3.2 and [d3-scale](https://d3js.org/d3-scale) 4.0                                                 | ISC        | November 2026 | They only do the mathematics of arcs, lines and axes. React draws the result, so style sheets, keys and touch stay in our hands                                                                                                                                                                                     |
| Movement                                                                       | Style sheets first. [Motion](https://motion.dev/docs/react) 15.0 only where they aren't enough, such as cards that slide to a new place | MIT        | December 2026 | Most movement here is simple. Motion can [follow the system's setting](https://motion.dev/docs/react-accessibility) for reduced motion                                                                                                                                                                              |

### Not chosen

- **[visx](https://github.com/airbnb/visx)** for drawing. It is good, free and works with React 19, but it wraps the same d3 mathematics, and nothing has been added to it since June 2026. Using d3 directly leaves one thing less to depend on.
- **[Base UI](https://base-ui.com/react/overview/about)** for menus and dialogs. It is a close second, also free, without a look, and well maintained. React Aria was chosen for its colour picker.
- **[Pragmatic drag and drop](https://atlassian.design/components/pragmatic-drag-and-drop/about)** by Atlassian, which the current app uses. It is smaller and says that it works on phones too, but it builds on the browser's own dragging. It is the one to fall back on.

### Doubts

Try these in a small sample before building on them:

- **React Flow** shows a small link to its makers in a corner of the map. The licence is free, but they [ask to keep the link](https://reactflow.dev/learn/troubleshooting/remove-attribution) unless one pays for a subscription. Its documentation doesn't say how to make a link with the keyboard, so "Link to…" in the menu must do that.
- **dnd kit** for React hasn't reached version 1.0, so an update can change how it is used. Fix the version. The older package, `@dnd-kit/core`, had its last release in 2024.
- **Holding a finger** on a scene both starts a drag and [opens its menu](common-rules.md#clicking-and-selecting). dnd kit and React Aria must agree on which it is: holding and moving drags, and holding still opens the menu.
- **Motion** adds about 33 kB when used in the simplest way, and [can't animate](https://motion.dev/docs/react-layout-animations) changes of layout inside drawings such as the Wheel.
- **Large stories.** None of these has been tried with [1,000 scenes](common-rules.md#speed-and-safety).

### What we make ourselves

No ready-made component fits these, because they are particular to this app:

- The Wheel: which wedge the pointer is over, splitting a wedge, and dragging round a circle.
- Dragging points in Intensity.
- The freehand drawing on an idea.
- Windows that float over a view, such as Edit scene and the Jotter, which can be moved and resized while the view stays in use.
- Reading a story file without running it. An existing parser, such as [Babel's](https://babeljs.io/docs/babel-parser), can take the file apart. The app then has to allow only what [a story file may contain](story-file.md#what-a-file-may-contain).

## Checks

- Each rule above has a property-based test, and breaking the rule on purpose makes that test fail.
- Taking any one component out changes only the part of the code that wraps it, and nothing in the story file.
- The app doesn't load anything from another site, components and fonts included.

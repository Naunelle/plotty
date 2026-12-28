# Build order

A suggested order for building the app, the basic version first. It is written for whoever turns this specification into tickets. The owner has fixed three things: saving and loading come early, the browser remembering the story comes early, and importing comes late. The rest of the order is a suggestion.

## How to turn this into tickets

- **One ticket is one feature** that can be seen or tested by itself, usually one section of a page. A step below is several tickets.
- **A ticket links to its section** and doesn't retell it. The specification stays the one place that says how the app works.
- **A ticket is done when:**
  1. every item under "Checks" that concerns it is an automatic test, and passes,
  2. the behaviour in its section that no check names has a test too,
  3. it meets the [requirements for every view](common-rules.md#requirements-for-every-view) and works by touch and with the keyboard alone,
  4. the [rules of the story](how-it-is-built.md#the-rules-of-the-story) still hold,
  5. all other tests still pass.
- **Don't guess at what is open.** When a section says that something is [open](open-questions.md#still-open), build the rest and leave that part out. Collect the questions for the owner.
- **What is [inferred](open-questions.md#inferred) can be built.** It is a reading of what the owner wants, and may change.
- **When the specification is wrong or silent,** change it in the same piece of work as the code, and note under "Inferred" what was assumed.

## The basic version

With these steps done, an author can start a story, plan it and keep it.

| Step | What to build                                                                                                                              | Pages                                                                                                                       | Done when, besides its checks                                                      |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| 1    | **The project.** The tooling, an empty page that is published, and the protection of main                                                  | [How it is built](how-it-is-built.md)                                                                                       | A merge publishes the page with a new version number. A failing test stops a merge |
| 2    | **The story's data.** Scenes, chapters, tags, links, the order of scenes, places on the wheel, undo, and the rules as tests. No screen yet | [Story model](story-model.md)                                                                                               | The rules hold for stories made at random                                          |
| 3    | **The story file.** Writing, reading, checking, and mistakes in a file                                                                     | [Story file](story-file.md), [Data and Markdown](data-and-markdown.md#the-data-structure)                                   | Any story that is made at random comes back the same                               |
| 4    | **The page around the views.** Tabs, title, Save story, Load story, undo, and the browser remembering the story. The skin Paper            | [The page around the views](page-frame.md), [Rules for every view](common-rules.md), [Appearance](appearance.md)            | A story survives a refresh, and saving and loading                                 |
| 5    | **Starting a story.** The New story screen, completely blank first and then the other templates                                            | [Starting a story](starting-a-story.md#the-new-story-screen), [Templates](templates.md)                                     |                                                                                    |
| 6    | **Edit scene,** with the title, the précis, the tags and the main text, and the text editor with its cleaning                              | [Shared windows](shared-windows.md#edit-scene), [Writing text](writing-text.md) up to "Cleaning rich text"                  |                                                                                    |
| 7    | **Scenes.** Overview first, then Cards and List. The chapter bar and the scene menu                                                        | [Scenes](scenes.md), [The page around the views](page-frame.md#chapter-bar), [Shared windows](shared-windows.md#scene-menu) |                                                                                    |
| 8    | **Tags,** without references, unassigned words and scanning. The tag filter                                                                | [Tags](tags.md), [Shared windows](shared-windows.md#tag-filter)                                                             |                                                                                    |
| 9    | **Wheel,** without Threads mode and wheels by chapter                                                                                      | [Wheel](wheel.md)                                                                                                           |                                                                                    |

## After that

Each of these steps can be built without the ones below it.

| Step | What to build                                                                        | Pages                                                                                                        |
| ---- | ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------ |
| 10   | **Threads,** and the wheel's Threads mode                                            | [Threads](threads.md), [Wheel](wheel.md#threads-mode)                                                        |
| 11   | **Intensity**                                                                        | [Intensity](intensity.md)                                                                                    |
| 12   | **Ideas:** the board, links between ideas and promoting. Then the Sketch panel       | [Ideas](ideas.md)                                                                                            |
| 13   | **Text**                                                                             | [Text](text.md)                                                                                              |
| 14   | **Notes on passages,** which need Ideas. Finding names, references and scanning      | [Writing text](writing-text.md#a-note-on-a-passage-becomes-an-idea), [Tags](tags.md#by-reference)            |
| 15   | **The Jotter, All notes, Colours and Stamps.** A scene's colour can be needed sooner | [Finding things](finding.md), [Shared windows](shared-windows.md#colours)                                    |
| 16   | **More looks and settings:** the skin Neon, Set up, tips and wheels by chapter       | [Appearance](appearance.md), [The page around the views](page-frame.md#set-up), [Wheel](wheel.md#by-chapter) |

## Late, or waiting for an answer

| What                                                                           | What it waits for                                                                            |
| ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------- |
| The [outline in Markdown](data-and-markdown.md#the-markdown)                   | What it shows is open                                                                        |
| The [kind of story](story-model.md#kind-of-story) and its words                | The list of kinds and their words are open. Until then every story uses the words of a novel |
| The [scene text panel](writing-text.md#the-scene-text-panel)                   | Whether it is needed is open                                                                 |
| [Importing a manuscript](import.md)                                            | Whether it is needed is open                                                                 |
| [Importing an existing story](starting-a-story.md#importing-an-existing-story) | The owner wants it late, and most of how it works is open                                    |

[Later ideas](open-questions.md#later-ideas) aren't part of this version at all.

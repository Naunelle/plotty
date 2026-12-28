# Story Shape: specification

This describes everything the app does, so that it can be built again from nothing by someone who has never seen the original or its code. It says what happens, not how to program it.

## What the app is

Story Shape helps a writer plan and write a book. The writer makes scenes, arranges them in chapters, follows plot threads through them, tags people and places, and writes the text itself. The same story can be seen in nine views, such as a wheel, a list and an outline. The scene ties them together: eight views show the same scenes in different ways, and the ninth, Ideas, holds what may become one. [How the views relate](how-views-relate.md) explains this, and is the page to read first.

It is meant as a new take on the architecture of stories. Its owner gives these reasons:

- **The wheel** stands for the arc of the story. One circle represents the entire book. An author can put a beat in any part of it, because the parts of a story may be added in any order. (Today the app spaces the scenes evenly. See [Wanted changes](wanted-changes.md).) It is a wheel because many models of how stories work describe them as wheels or cycles. [Wheel](wheel.md#where-the-idea-comes-from) says which.
- **The staves** are a chart of intensity by scene. The musical look is only one way to draw it.
- **An unplaced scene has no place in the circle yet.** A scene can be made first and kept in the wheel's outer track for the time being, until the author places it.
- **Tags are the main way to describe a scene.** A tag is one general idea. Characters and themes are kinds of tag, and not things of their own.
- **Colours have no meaning of their own.** The author can give any beat any colour. The automatic colours are only a starting look.
- **When in doubt, keep the feature.** Don't leave out something this specification describes because it seems small or rarely used.
- **Chapters and beats differ in length,** as in any fiction. Nothing in the app may assume that they are equal, or suggest to the writer that they should be.

It is a single web page that works without a server or an account. The story stays on the writer's device: it is autosaved in the browser, and saved for good by exporting it as a file.

## Pages

| Page                                         | What it covers                                                            |
| -------------------------------------------- | ------------------------------------------------------------------------- |
| [How the views relate](how-views-relate.md)  | What the views share, what each is for, and what a change shows elsewhere |
| [Rules for every view](common-rules.md)      | Selection, keys, undo, touch, accessibility, requirements                 |
| [Story model](story-model.md)                | Scenes, chapters, parts, threads, tags, words, and their rules            |
| [Story file format](story-file.md)           | The exact contents of a saved file                                        |
| [The page around the views](page-frame.md)   | Tabs, title, files, autosave, chapter bar, Set up, tips                   |
| [Shared windows](shared-windows.md)          | Edit scene, Colours, Stamps, filters, the scene menu                      |
| [Writing text](writing-text.md)              | The rich text editor, notes on the text, the scene text panel             |
| [Finding things](finding.md)                 | All notes, Jotter, Find & replace                                         |
| [Importing a manuscript](import.md)          | Bringing in text from Scrivener or other programs                         |
| [Scenes](scenes.md)                          | Overview, Cards and List                                                  |
| [Text](text.md)                              | The list of scenes beside a page for writing                              |
| [Wheel](wheel.md)                            | The story as a circle, threads on the wheel, wheels by chapter            |
| [Book](book.md)                              | Parts and chapters as an outline                                          |
| [Threads](threads.md)                        | Rows, web, and the window for one thread                                  |
| [Tags](tags.md)                              | The tag library                                                           |
| [Count](count.md)                            | Words, goals and targets                                                  |
| [Staves](staves.md)                          | Threads as music                                                          |
| [Ideas](ideas.md)                            | The board of quick notes and sketches                                     |
| [Appearance](appearance.md)                  | The Paper and Neon looks, and every palette                               |
| [Wanted changes](wanted-changes.md)          | What the owner wants to work differently from the original                |
| [A new design for tags](tag-design.md)       | The largest wanted change: tags with a strength in each scene             |
| [Sources and differences](open-questions.md) | Where this differs from the original, and what was inferred               |

## How to read it

- **It comes from the original app,** which was read from start to finish. It describes the intended behaviour. Where the original has a known fault, this gives the right behaviour. [Sources and differences](open-questions.md) lists those, and what was inferred.
- **It describes the app as it is, and why.** The few things that the owner wants to be different are in [Wanted changes](wanted-changes.md) and [A new design for tags](tag-design.md). Where the two disagree, build the wanted change.
- **Words in quotation marks** are the exact words on the screen. The app is in British English.
- **Numbers** such as sizes, limits and times are meant exactly, unless they say "about". Sizes are in CSS pixels.
- **"Cmd"** means the Command key on a Mac and Ctrl elsewhere.
- **"Saved in the story"** means it is in the exported file. **"Remembered on this device"** means that the browser keeps it, and that it never reaches the file.
- **"Checks"** at the end of a page say how to tell that it works.

## What is free to choose

Programming language, libraries, structure, names in code, and how preferences are stored on the device are all open. So are details of layout that aren't described. These are fixed: the story file, what each action does, the words on the screen, and the rule that the two looks never differ in layout.

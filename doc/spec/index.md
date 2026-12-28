# Story Shape: specification

This describes everything the app does, so that it can be built again from nothing by someone who has never seen the original or its code. It says what happens, not how to program it.

**Status:** being written. Pages marked "soon" aren't here yet.

## What the app is

Story Shape helps a writer plan and write a book. The writer makes scenes, arranges them in chapters, follows plot threads through them, tags people and places, and writes the text itself. The same story can be seen in nine views, such as a wheel, a list and an outline.

It is a single web page that works without a server or an account. The story stays on the writer's device: it is autosaved in the browser, and saved for good by exporting it as a file.

## Pages

| Page                                       | What it covers                                                 |      |
| ------------------------------------------ | -------------------------------------------------------------- | ---- |
| [Rules for every view](common-rules.md)    | Selection, keys, undo, touch, accessibility, requirements      | soon |
| [Story model](story-model.md)              | Scenes, chapters, parts, threads, tags, words, and their rules |      |
| [Story file format](story-file.md)         | The exact contents of a saved file                             |      |
| [The page around the views](page-frame.md) | Tabs, title, files, autosave, chapter bar, Set up, tips        | soon |
| [Shared windows](shared-windows.md)        | Edit scene, Colours, Stamps, filters, the scene menu           | soon |
| [Writing text](writing-text.md)            | The rich text editor, notes on the text, the scene text panel  | soon |
| [Finding things](finding.md)               | All notes, Jotter, Find & replace                              | soon |
| [Importing a manuscript](import.md)        | Bringing in text from Scrivener or other programs              | soon |
| [Scenes](scenes.md)                        | Overview, Cards and List                                       | soon |
| [Text](text.md)                            | The list of scenes beside a page for writing                   | soon |
| [Wheel](wheel.md)                          | The story as a circle, threads on the wheel, wheels by chapter |      |
| [Book](book.md)                            | Parts and chapters as an outline                               |      |
| [Threads](threads.md)                      | Rows, web, and the window for one thread                       |      |
| [Tags](tags.md)                            | The tag library                                                | soon |
| [Count](count.md)                          | Words, goals and targets                                       |      |
| [Staves](staves.md)                        | Threads as music                                               |      |
| [Ideas](ideas.md)                          | The board of quick notes and sketches                          |      |
| [Appearance](appearance.md)                | The Paper and Neon looks, and every palette                    | soon |
| [Open questions](open-questions.md)        | What was inferred, and what the owner may still decide         | soon |

## How to read it

- **It comes from the original app,** which was read from start to finish. It describes the intended behaviour. Where the original has a known fault, this gives the right behaviour. Where the owner hasn't decided something, it gives the default to build, and [Open questions](open-questions.md) lists it.
- **Words in quotation marks** are the exact words on the screen. The app is in British English.
- **Numbers** such as sizes, limits and times are meant exactly, unless they say "about". Sizes are in CSS pixels.
- **"Cmd"** means the Command key on a Mac and Ctrl elsewhere.
- **"Saved in the story"** means it is in the exported file. **"Remembered on this device"** means that the browser keeps it, and that it never reaches the file.
- **"Checks"** at the end of a page say how to tell that it works.

## What is free to choose

Programming language, libraries, structure, names in code, and how preferences are stored on the device are all open. So are details of layout that aren't described. These are fixed: the story file, what each action does, the words on the screen, and the rule that the two looks never differ in layout.

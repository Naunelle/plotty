# Open questions

What the owner may still decide, and what was inferred. Each has a default, which the other pages describe. Build the default unless the owner says otherwise.

## What a feature is for

These would change the most.

1. **Where a scene sits on the wheel.** The owner says that the wheel stands for the arc of the story, and that an author can put a beat in any part of it, in any order. The original spreads the placed scenes evenly, so adding one moves others along the arc. Should a scene stay where the author put it, so that gaps show what is still missing? If so, its place must be saved in the story file. Default: spread them evenly, as in the original.
2. **What the colours show.** A scene's automatic colour comes from its place in its chapter, so the four colours repeat for each chapter and don't match the quarters of a wheel of the whole book. Default: as in the original.
3. **Start and End of a thread.** They are worked out when a scene joins or leaves the thread, and not when scenes are moved or deleted. A thread's Start can then come after its End. Default: as in the original, described in [Story model](story-model.md#roles).
4. **Major turning point.** A scene can be marked as one in the file, and shows "★", but nothing in the app sets it. Default: keep and show it.
5. **Unplaced scenes.** Are they ideas without a place yet, or scenes that were cut? That decides whether they belong in word counts, Staves and threads. Default: as each page says.
6. **The scene text panel.** The original lays it over the view and lets it slide away. Making the view smaller instead keeps everything in sight. Default: either, as long as the view stays usable.

## Decisions with a default

| Question                                                                  | Default                                             | Other choice                      |
| ------------------------------------------------------------------------- | --------------------------------------------------- | --------------------------------- |
| Should keys for scenes work while typing?                                 | Never. In the original they sometimes delete scenes | As in the original                |
| What should the `Delete` key do?                                          | Delete, with a message and Undo                     | Ask first, or delete silently     |
| Should the wheel have a right-click menu?                                 | Yes: Open, Unplace, Delete                          | No                                |
| Which threads does clicking a scene in the wheel's Threads mode pick out? | All of its threads                                  | Only the first                    |
| Should Find & replace cover chapter and part titles, all notes and ideas? | Yes, each can be unticked                           | No                                |
| Can a scene be in the same thread twice?                                  | No, and `Return` adds a thread                      | Yes                               |
| Does a hidden outer track take clicks?                                    | No                                                  | Yes                               |
| Does merging tags ask first?                                              | Yes, for a second click                             | No, with Undo                     |
| Do Book, Threads and Tags follow the chapter bar?                         | No, and they say so                                 | Yes                               |
| Are folded chapters in Cards remembered?                                  | Yes                                                 | No                                |
| Where do new scenes from a manuscript go?                                 | In the last chapter, which the window names         | In a chapter that is chosen       |
| Can a word count be typed for a scene that has text?                      | No                                                  | Yes, until the text changes       |
| Do the totals in Count follow the chapter bar?                            | No, they cover the whole book and say so            | Yes                               |
| Can scenes be reordered by dragging wedges on the wheel?                  | No, only with the keyboard and in other views       | Yes                               |
| Does the list in Text have a menu and the keys for scenes?                | No, that view is for typing                         | Yes, while the list has the focus |

## Differences from the original

Faults that this specification corrects:

- Start Over and Clear Threads said that they couldn't be undone. They can.
- Tag notes didn't work with several scenes open in Text.
- Web drew scenes in an old order after chapters were moved.
- Ideas could end up out of reach in a narrower window.
- Neon changed fonts and some borders.

Added, because everything must work without a mouse:

- Moving chapters in Book, and turning ideas into scenes, from the keyboard.
- Changing the intensity in Staves with keys.
- Dragging by touch on every device.
- Matching a section to a scene from a menu on the wheel.

## Inferred

These follow from how the original behaves, and nobody has confirmed them:

- The limits for speed and size in [Rules for every view](common-rules.md#speed-and-safety).
- That `Escape` closes one thing at a time.
- How to show story colours in [Neon](appearance.md#story-colours-in-neon). The original has a rule for changing any colour, which isn't repeated here.

## Kept but without a use

Files can hold characters, themes, kinds of tags and old labels that the app no longer shows. They are read and written back, so that nothing is lost. See [Story file format](story-file.md#old-data). Should they go, or come back as tags?

# Open questions

What the owner may still decide, and what was inferred. Each has a default, which the other pages describe. Build the default unless the owner says otherwise.

## What a feature is for

These would change the most.

1. **Several chapters on one wheel.** The owner decided that the author chooses where on the circle a beat goes. But every new chapter brings seven beats of its own, and the circle is shared by the whole book. Should each chapter have its own circle instead, with its own places? Default: one circle for the book, where a new chapter's beats squeeze in at the end until the author moves them or presses "Spread evenly". The wheels by chapter stay evenly spread.
2. **The width of a beat.** Should the author be able to drag the edge of a wedge, to make a beat longer or shorter? Default: no. Width comes from splitting and from the room there is.
3. **Start and End of a thread.** They are worked out when a scene joins or leaves the thread, and not when scenes are moved or deleted. A thread's Start can then come after its End. Default: as in the original, described in [Story model](story-model.md#roles).
4. **Major turning point.** A scene can be marked as one in the file, and shows "★", but nothing in the app sets it. Default: keep and show it.
5. **Making new scenes.** Unplaced means cut, and the scenes of the story are the ones in the circle. But "+ New Card" in Scenes, a new scene from an idea, and a new card from a thread's window all make unplaced scenes. Should they be placed instead, or does the author place them by hand? Default: unplaced, as in the original.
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
| Does the list in Text have a menu and the keys for scenes?                | No, that view is for typing                         | Yes, while the list has the focus |

## Differences from the original

Faults that this specification corrects:

- Start Over and Clear Threads said that they couldn't be undone. They can.
- Tag notes didn't work with several scenes open in Text.
- Web drew scenes in an old order after chapters were moved.
- Ideas could end up out of reach in a narrower window.
- Neon changed fonts and some borders.
- The wheel spread all scenes evenly after every change. The owner decided that a scene stays where the author puts it.
- Unplaced scenes were in Staves, in the threads' rows and web, and could be the Start or End of a thread. The owner said that they are cut scenes, so they are left out.

Added, because everything must work without a mouse:

- Moving chapters in Book, and turning ideas into scenes, from the keyboard.
- Changing the intensity in Staves with keys.
- Dragging by touch on every device.
- Matching a section to a scene from a menu on the wheel.

## Inferred

Nobody has confirmed these:

- What follows from unplaced scenes being cut: that they are left out of Staves, the rows and web of Threads, and the roles of threads. Leaving them out of the word total is as in the original.
- How a scene gets its [place on the wheel](story-model.md#places-on-the-wheel) when the author doesn't choose one, how it is saved, "Spread evenly", and the keys for moving it. The owner decided only that a story starts with the standard beats, that beats can be split and inserted, that they needn't line up after one is deleted, and that the author decides where each goes.
- The limits for speed and size in [Rules for every view](common-rules.md#speed-and-safety).
- That `Escape` closes one thing at a time.
- How to show story colours in [Neon](appearance.md#story-colours-in-neon). The original has a rule for changing any colour, which isn't repeated here.

## Kept but without a use

Files can hold characters, themes, kinds of tags and old labels that the app no longer shows. They are read and written back, so that nothing is lost. See [Story file format](story-file.md#old-data). Should they go, or come back as tags?

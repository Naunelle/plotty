# Sources and differences

The other pages describe the original app. This page says where they differ from it, and what was inferred. No questions are waiting for the owner. What the owner wants to change is in [Wanted changes](wanted-changes.md).

## Faults that this specification corrects

- Start Over and Clear Threads said that they couldn't be undone. They can.
- Tag notes didn't work with several scenes open in Text.
- Web drew scenes in an old order after chapters were moved.
- Ideas could end up out of reach in a narrower window.
- Neon changed fonts and some borders.

## Smaller differences

Here the original does something surprising, and these pages describe a safer or clearer behaviour. The owner hasn't confirmed them one by one.

| Subject                                       | In the original                             | On these pages                                 |
| --------------------------------------------- | ------------------------------------------- | ---------------------------------------------- |
| Keys for scenes while typing                  | They sometimes delete scenes                | They never work while typing                   |
| The `Delete` key                              | Deletes without a word                      | Deletes, with a message and Undo               |
| Right-click menu on the wheel                 | Promised in the help, but missing           | Open, Unplace and Delete                       |
| Clicking a scene in the wheel's Threads mode  | Picks out only the first of its threads     | Picks out all of them                          |
| Find & replace                                | Misses chapter titles, some notes and ideas | Covers them, and each can be unticked          |
| The same thread twice on one scene            | Possible, and `Return` doesn't add a thread | Not possible, and `Return` adds one            |
| A hidden outer track                          | Still takes clicks                          | Takes none                                     |
| Merging tags                                  | Happens at once                             | Needs a second click                           |
| Book, Threads and Tags with chapters chosen   | Show the whole story without saying so      | Show the whole story and say so                |
| Folded chapters in Cards                      | Forgotten                                   | Remembered on this device                      |
| New scenes from a manuscript                  | Go in the last chapter without a word       | Go in the last chapter, which the window names |
| Typing a word count for a scene that has text | Possible, but the next edit replaces it     | Not possible                                   |
| Totals in Count with chapters chosen          | Cover the whole book without saying so      | Cover the whole book and say so                |

These were added, because everything must work without a mouse:

- Moving chapters in Book, and turning ideas into scenes, from the keyboard.
- Changing the intensity in Staves with keys.
- Dragging by touch on every device.
- Matching a section to a scene from a menu on the wheel.

## Inferred

Nobody has confirmed these:

- [Why each view is there](how-views-relate.md#why-each-one-is-there), except for the Wheel, Staves, Scenes and Tags.
- The limits for speed and size in [Rules for every view](common-rules.md#speed-and-safety).
- That `Escape` closes one thing at a time.
- How to show story colours in [Neon](appearance.md#story-colours-in-neon). The original has a rule for changing any colour, which isn't repeated here.

## An idea that isn't decided

The owner is thinking about giving tags something like a "kind of a kind": more than the plain word that a tag's type is today. Nothing about it is settled, so don't build it.

## Kept but without a use

Files can hold characters, themes, kinds of tags and old labels that the app no longer shows. They are read and written back, so that nothing is lost. See [Story file format](story-file.md#old-data). The owner's rule is to keep a feature when in doubt, so they stay. Characters and themes themselves are now kinds of [tag](story-model.md#tags).

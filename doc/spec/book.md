# Book

The outline of the book: its chapters as cards, in bands for the parts. It always shows the whole book. When only some chapters are chosen in the chapter bar, a line says that the whole book is shown.

## Bands

- Each part is a band with its name, its chapters, and "Chapter 3" or "Chapters 3–6", which are their numbers in the book.
- Chapters in no part that follow each other share a band called "No Part".
- Bands are in the order of the book. The order of the cards here is the order of the chapters everywhere.
- If the chapters of a part are spread out in the book, the band stands where its first chapter is and holds all of them. The first change made by dragging then puts them together in the book too.

## A chapter card

- Its number and title, and a square button for its colour, which opens the Colours window on that chapter.
- A small square for each scene, up to 24, and then "+N". Placed scenes come first and are darker.
- "5 scenes · 3,200 words". The words part is left out when there are none. Unplaced scenes count in both.

## Dragging

While something is dragged, the place where it would land is marked.

| Drag                     | Onto                                             | Result                                                                        |
| ------------------------ | ------------------------------------------------ | ----------------------------------------------------------------------------- |
| A chapter                | Another chapter                                  | It goes before that one, into its part                                        |
| A chapter                | A band                                           | It goes to the end of that part                                               |
| A chapter                | "Drop a chapter here to start a new Part"        | A new part with that chapter, at the end of the book                          |
| A chapter                | "Drop a chapter here to leave it without a Part" | It goes to the end of the book, in no part                                    |
| A band, by its "⋮⋮" grip | Another band                                     | All its chapters move before that band. Bands without a part can be moved too |

- A new part is named "Part N". N starts at the number of parts plus one, and goes up until the name is free.
- A part that loses its last chapter goes, with its notes.
- Two bands without a part that come to stand next to each other become one.
- Dropping something on itself changes nothing.
- Each drop is one step of Undo.

Everything that can be dragged can also be done from the keyboard, with the same results: with a chapter or a band focused, `Cmd`+arrow keys move it earlier or later, and a menu offers each part, a new part and no part. This is new: in the original, only a mouse works.

## Parts

- Double-clicking a part's name renames it. `Return` or leaving the field saves, `Escape` cancels, and an empty name is ignored.
- "×" removes the part. Its chapters and scenes stay. If the part has a note in the Jotter, it first asks "Remove this Part and its Jotter note? The chapters and scenes are kept."

## Filter

The [tag filter](shared-windows.md#tag-filter) is above the bands. A chosen tag fades to 30% the chapters with no scene that has it.

## Checks

- With chapters 1 to 4, where 2 and 3 are part A: dropping 1 on 3 gives the order 2, 1, 3, 4, with 1 in part A.
- Dragging both chapters out of part A removes part A.
- With parts named "Part 1" and "Part 3", a new one is "Part 4". With only "Part 2", it is "Part 3".

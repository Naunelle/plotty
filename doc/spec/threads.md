# Threads

Every thread of the story. It always shows the whole story, also when only some chapters are chosen, and says so. What a thread is, and how Start, Step and End are given, is in [Story model](story-model.md#threads).

The window for one thread, described below, is shared with the wheel.

## The library

On the left is the list of threads, in the order they were made. Each has a "Resolved" tick box, its colour and its name. A resolved thread is grey.

- Clicking a name **picks out** the thread: the others fade. Clicking it again, or "Clear filters", ends that. Only one can be picked out here.
- Double-clicking a name, in the list or in either layout, opens the thread's window.
- "+ New thread" asks for a name. `Return` or "Add" adds it, and `Escape`, Cancel or a click outside closes the dialog. An empty name does nothing. The name of an existing thread is refused with "A thread with that name already exists."

With no threads the list says "None", and the page says "No threads yet — add a thread to a scene first."

## Swimlanes

Unplaced scenes were cut from the story, so they show in neither layout. The window of a thread lists them after its other scenes, marked "Unplaced". The original treats them like the others.

One row for each thread: its name, and its scenes in story order joined by short lines. A scene is a box in the thread's colour with "Start — title", "Step 1 — title", "Step 2 — title" or "End — title". Hovering shows the chapter. A thread without placed scenes says "No links yet". Long rows wrap or scroll inside the page.

## Web

Each thread is a line that runs from left to right through its scenes.

- Every scene that is in any thread has a column of its own, in story order, 140 pixels apart.
- Each thread has a level of its own, 64 pixels apart, given by its [row number](story-model.md#row-number). Its name is at the left.
- A scene in one thread is a dot of radius 6 in the thread's colour, at the thread's level. A scene in several threads is one grey dot of radius 8, halfway between their levels on average. All their lines run through it.
- Hovering a dot shows "Step 1 — title". For a scene in several threads it shows the title.
- With a thread picked out, other lines and dots fade to 20%.
- The drawing scrolls sideways when it is wide.

Clicking a scene in either layout opens it in Edit scene.

## Clearing

"Clear Threads…" opens a dialog titled "Clear Threads", with a choice of:

- **"Clear links only":** "Removes the connections between scenes. Thread names stay, so you can re-link later."
- **"Clear hubs & links":** "Removes the links above and deletes the threads themselves from the library." Their notes, colours and resolved marks go too.

It starts on "Clear links only". The dialog says that Undo brings them back. Passage notes that named a deleted thread stay, without the thread.

## The window of a thread

A floating window, 480 pixels wide, that starts near the top in the middle. It is dragged by its title and at least 80 pixels of it stay in reach. Its place is remembered on this device. Any view stays usable behind it.

From top to bottom:

1. **A menu of threads** at the top, when there is more than one. Choosing another shows it in the same window.
2. **The name,** in a field. `Return` or leaving the field renames the thread everywhere. An empty name goes back to the old one. The name of another thread is refused with "A thread with that name already exists."
3. **"Show scene text"** opens the scene text panel with the texts of all the thread's scenes, in story order.
4. **"Resolved (you decide when the story has settled this thread)".**
5. **"Color":** the eight thread colours. "Reset to auto" shows when a colour was chosen.
6. **"Scenes in this thread":** each with Start, Step N, End or "Unplaced", its title, and "×" to take it out of the thread. Clicking one shows its text in the scene text panel. `Cmd`+click and `Shift`+click show several. With none it says "None yet."
7. **"Choose a scene…" and "+ Add scene":** adds a scene to the thread. The menu offers only scenes that aren't in it.
8. **"+ New unplaced card":** asks for a title. `Return` or "Create" makes an unplaced scene with that title, in the last chapter of the story, and adds it to the thread. A line explains that the scene is outside the story until it is placed.
9. **"Notes / commentary":** plain text, saved as it is typed. When empty it says "Paste a quote and citation, or write commentary about this thread..."
10. **"Delete this thread":** needs a second click within 3 seconds. It says nothing about the scenes going, because they stay.

When it is opened from Web, points 7 and 8 and the "×" buttons are replaced by "Switch to Swimlanes to add or change links."

## Checks

- Scenes A, B and C in story order, added to a thread in the order C, A, B, show as Start A, Step 1 B, End C.
- Moving C before A then makes C the Start and B the End.
- Moving a chapter to another place changes the order of columns in Web.
- After renaming a thread without a chosen colour, its colour is the same as before.

# Open questions

What is still to be decided, what is for later, what was inferred, and how this differs from the prototype.

## Still open

Nobody has decided these. Ask the owner before building the parts that depend on them.

1. **Threads and Staves.** They are two views here: Staves is the graph of strength, and Threads shows where a tag appears and what happens to it. This is a reading of what the owner said about Staves, and still to be confirmed.
2. **The range of strengths.** How high and how low can one go, and in what steps? Staves shows -5 to 5 in halves.
3. **Setup and Payoff.** They are kinds of tag. Are a setup and its payoff joined in some way, so that the app can tell when a setup is never paid off?
4. **Kinds.** Must every tag have one? Can the author add kinds? Can a kind carry more than its name, as a "kind of a kind"?
5. **The warning about a tag that never matters.** Where does it show? Can the author dismiss it?
6. **The name Staves.** It comes from the prototype, where the graph looked and played like music. Does it stay, now that this is only a graph?
7. **Tagging from the text.** Tags found in the text get a strength of 1. Is that right for a name that is only mentioned? And names are only looked for in the main text, which many scenes won't have now that the summary matters most. Should summaries be searched too?
8. **Major turning points.** A scene can [have the mark](story-model.md#major-turning-point), but nothing sets it. How does the author do that, or is a turning point a kind of tag?
9. **Only the scenes of a tag.** Does [that](tags.md#following-a-tag-through-the-story) work in every view? Can it take several tags at once?
10. **Links between ideas.** Does the explanation of a label belong to one [link](ideas.md#linking-ideas), or to every link with that label? Has a link a direction, as in "A creates B"? A link carries over when both ideas are promoted. Does it then show between the tags or scenes, or stay in the background?
11. **Types of ideas and kinds of tags.** Ideas are Place, Person, Event, Object or Theme. Tags have [kinds](story-model.md#what-a-tag-has), such as Character, Object and Theme. Are they the same list, and does a promoted idea give its type to the tag? Until this is decided, the new tag has no kind.
12. **Editing a story file by hand.** A [story file](story-file.md) can be read and changed in an editor. Does the author want to do that? Then comments might have to be kept when the app saves.
13. **The outline in Markdown.** Which parts of the plan does it show: summaries, tags and strengths, notes, text that is written already? What are its headings: chapters, scenes?
14. **Importing into an open story.** Reading Markdown back in is an [import](starting-a-story.md#importing-an-existing-story) that works out the structure, not an exact reverse. When a story is already open, does the import match its scenes, for example after someone filled in the outline, or does it always start a new story?
15. **Writing with an AI.** Does it happen in the app, or outside it with the exported Markdown? Writing in the app would send the story to a service, while today [nothing is sent anywhere](common-rules.md#speed-and-safety).
16. **Working out the structure of an existing story.** It makes the [scenes, tags and chapters](starting-a-story.md#importing-an-existing-story). Does it also place the scenes on the wheel, which is likely, and infer the strength of each link? What becomes of a source with neither acts nor chapters, or with both? What does the reading? An AI is likely, but the owner hasn't chosen, and it could mean sending the story to a service. Which kinds of file can it read?
17. **[Templates](templates.md).** The owner chose nine structures and six genres.
    - Does a genre also bring tags to begin with, such as "Clue" and "Red herring" for a murder mystery? This is a suggestion.
    - Are the beats of the genres right? They are put together from several sources, and those of body horror follow one film.
    - Save the Cat, Story Circle and others are methods with names that belong to other people. The names, and the use of their beats, need checking before the app has them.
    - Do the words in the [hub](wheel.md#hub) follow the template? Until this is decided, every story starts with those of the Story Circle.
    - Does a chapter that is added later still get [seven starter scenes](story-model.md#starter-scenes), or does it start empty?
    - Do the two plays also set the [kind of story](story-model.md#kind-of-story) to a play?
18. **The [kind of story](story-model.md#kind-of-story).** The owner's examples are a novel, a novella, a short story, a play and a solo speech. Are there others? What does each call its divisions, and which other words does it change? How does it guide importing and writing? Does an import work out the kind?
19. **[Settings](page-frame.md#settings).** Story settings hold the kind of story, and System settings the skin. What else belongs in each? Which other buttons move from the top, and does Set up become a part of System settings?
20. **[Skins](appearance.md#skins).** Which come first, and what does each look like? Do Paper and Neon keep the same layout as each other?
21. **Several [verbs](story-model.md#the-verb) on one link.** Can a link have more than one, when more than one thing happens to a tag in a scene?
22. **What belongs in a tool for planning plots.** The owner said that Plotty is one. A scene has a summary and an optional [main text](story-model.md#a-scenes-summary-and-main-text), and both are written in [Edit scene](shared-windows.md#edit-scene). Nothing has been removed, but these parts are in question:
    - The [scene text panel](writing-text.md#the-scene-text-panel) beside other views. Edit scene and the [Text](text.md) view may be enough.
    - Passage notes on the main text.
    - [Find & replace](finding.md), which could still be of use for summaries, notes and names.
    - [Importing a manuscript](import.md) with its text, as opposed to working out the plan of an existing story.
23. **Writing in the [Text](text.md) view.** Is it only for reading, with changes made in Edit scene, or can the author also write in the page itself, if that doesn't spoil the reading?

## Later ideas

These are for a future version. Don't design or build them now.

- **Judging loose ends.** The app could tell a thread that is finished from one that just disappears, perhaps with a mark that the author sets. The owner sees this as a system to design later, because an early end can be right: a character can die in an early scene. Nor is a death the end, because a dead character [can return](threads.md#presence-not-life) or go on shaping the story. The simple warning about a [gun that never fires](story-model.md#a-gun-that-never-fires) is part of the app now.
- **Count.** The prototype has a view for words. It sets a word goal for the book, shares it out over the scenes that aren't written yet, lets each scene have a target of its own, and draws a chart of how the words add up against an even pace. The owner took it out for now. Plain word counts stay.
- **Book and parts.** The prototype has a view with the chapters as cards and without their scenes. The cards can be dragged into another order, and grouped into named parts, such as "Part One", which have notes of their own. The owner took the view out for now. Chapters are moved in [Scenes](scenes.md#moving-chapters) instead. That parts go with it is a reading of this, and still to be confirmed.

- **Saving a story as a structure.** An author could save a story of their own as a [template](templates.md), and start other stories from it. The owner likes the idea, and wants the basic version to save and load stories only.

## Differences from the prototype

The owner asked for these:

- **Tags** have an icon, a description, and a strength and a verb in each scene. There is a warning for what never matters, Staves plots any tags, and one tag can be followed. In the prototype a tag was only on a scene or not.
- **A scene stays where the author puts it** on the wheel. The prototype spread all scenes evenly after every change.
- **There is no Book view,** and chapters aren't grouped into parts, [for now](#later-ideas).
- **There is no Count view,** and there are no word goals or targets, [for now](#later-ideas).
- **A new story starts from a [template](templates.md).** The prototype offered its seven starter scenes or an empty story, behind a button "Start Over".
- **[Text](text.md) is one continuous column.** The prototype had a list of scenes beside a page for one of them.
- **[Staves](staves.md) is only a graph.** The prototype could also play it as music. The owner dropped that, because it was an experiment without real value.
- **A thread is a [view of a tag over time](threads.md).** In the prototype, threads were separate from tags, with an intensity in each scene and a mark for resolved ones, and their Start and End could end up the wrong way round.
- **Ideas** can become tags, and stay linked to what they became. In the prototype they could only become scenes, or be added to one, and nothing joined the two afterwards. Ideas can also be linked to each other, with labels.
- **A formal data structure** is the record, saved as [TypeScript without logic](story-file.md), and the Markdown is an outline made from it. In the prototype, one file in the style of Markdown was both.
- **Stories saved by the prototype,** or by the version built from it, don't open in the new app. Characters, themes and labels from an earlier way of tagging, which only came from such files, are gone.
- **Any existing story** can be imported, and the app works out its structure. The prototype could only bring in text that had a heading for each scene.
- **Story settings and System settings** are two separate places. In the prototype the look had buttons at the top.
- **Skins** can be added, and can differ radically, also in fonts and sizes. The prototype had two fixed looks, Paper and Neon.
- **The kind of story** is a setting, which decides words such as "act" or "chapter". The prototype always said "chapter".
- **Unplaced scenes** have a column of their own in Overview. In the prototype they were in a part of each chapter's column.

### Faults that aren't repeated

- Start Over and clearing threads said that they couldn't be undone. They can.
- Tag notes didn't work with several scenes open in Text.
- Web drew scenes in an old order after chapters were moved.
- Ideas could end up out of reach in a narrower window.

### Smaller differences

Here the prototype does something surprising, and this specification has a safer or clearer behaviour. The owner hasn't confirmed them one by one.

| Subject                                       | In the prototype                            | Here                                           |
| --------------------------------------------- | ------------------------------------------- | ---------------------------------------------- |
| Keys for scenes while typing                  | They sometimes delete scenes                | They never work while typing                   |
| The `Delete` key                              | Deletes without a word                      | Deletes, with a message and Undo               |
| Right-click menu on the wheel                 | Promised in the help, but missing           | Open, Unplace and Delete                       |
| Clicking a scene in the wheel's Threads mode  | Picks out only the first of its threads     | Picks out all of them                          |
| Find & replace                                | Misses chapter titles, some notes and ideas | Covers them, and each can be unticked          |
| A hidden outer track                          | Still takes clicks                          | Takes none                                     |
| Merging tags                                  | Happens at once                             | Needs a second click                           |
| Threads and Tags with chapters chosen         | Show the whole story without saying so      | Show the whole story and say so                |
| Folded chapters in Cards                      | Forgotten                                   | Remembered on this device                      |
| New scenes from a manuscript                  | Go in the last chapter without a word       | Go in the last chapter, which the window names |
| Typing a word count for a scene that has text | Possible, but the next edit replaces it     | Not possible                                   |

These were added, because everything must work without a mouse:

- Moving chapters in Scenes, and turning ideas into scenes, from the keyboard.
- Changing the strength in Staves with keys.
- Dragging by touch on every device.
- Matching a section to a scene from a menu on the wheel.

## Inferred

Nobody has confirmed these:

- How a scene gets its [place on the wheel](story-model.md#places-on-the-wheel) when the author doesn't choose one, how dragging and splitting work, how places are saved, and that wheels [by chapter](wheel.md#by-chapter) are evenly spread. The owner decided that a story starts from a template, that beats can be split and inserted, that they needn't line up after one is deleted, that the author decides where each goes, and that one circle is the entire book.
- How [templates](templates.md) work: the prompts, that beats share the circle equally at first, that only the two plays have several chapters, their icons, and that the story doesn't remember its template. The owner chose the nine structures and the six genres, and wants to lean into the anatomy of stories.
- On the [New story screen](starting-a-story.md#the-new-story-screen): that it takes the place of Start Over and shows when the browser has no story, that a chosen card shows its beats, and that loading and importing are offered there too. The owner asked for a tentative name, and then a choice of structures with a title, a description, a link and an icon.
- How the browser [remembers the story](page-frame.md#coming-back): that every change is kept, which story comes back, and where older copies are listed. The owner decided that a refresh brings the story back by itself. The prototype asked first, in a banner.
- The details of the ["Unplaced" column](scenes.md#overview): one for all chapters, last, always in sight, and naming each scene's chapter.
- The details of [promoting an idea](ideas.md#promoting-an-idea): what is copied, that the idea then goes to Used, where the link shows and how it is saved. The owner decided that an idea can be promoted into a scene or a tag from its right-click menu, that it keeps the link, and that other targets may follow.
- How links between ideas are made, changed and shown, and what merging, parking and deleting do to them. The owner decided that ideas can be linked, that links can have labels, and that a label's meaning can be explained.
- That every feature works in every skin. The owner decided only that skins can be radically different, and that things needn't stay in the same place.
- The word "skin". The owner said that the appearance should be skinnable, and apart from the themes of a story.
- That changing the [kind of story](story-model.md#kind-of-story) leaves the author's own words alone, and that a story without one uses the words of a novel.
- The details of the [story file](story-file.md): one definition for each thing, the names of types and fields, the ending `.story.ts`, that the app reads a file without running it, that a file with anything besides definitions is refused, and what happens with each kind of mistake. The owner decided that it is TypeScript and holds no logic.
- The names "Load story", "Save story" and "Export Markdown", and the messages about saving. The prototype said "Import .md" and "Export .md".
- How [Threads](threads.md) works for tags: the names Introduced, Step and Last seen, the choice of tags that Threads, Staves and the wheel share, the words about how long a tag has been gone, that unplaced scenes don't count for that, and that notes and the window went from threads to tags. The owner decided that a thread is a view of a tag over time, and that it is there to see the timeline of anything in the story.
- That a tag which falls to zero after it has mattered gets no warning.
- How [Text](text.md) works: a summary in a lighter style where a scene has no main text, scene breaks without titles, unplaced scenes left out, a bar that slides away, and the contents, which come from the prototype's list and start hidden. The owner said that Text is a text-centred view of the same content, one scene after another, that looks continuous and is as close as possible to reading a book.
- Moving chapters by their headings in [Scenes](scenes.md#moving-chapters).
- That the main text is folded in Edit scene while it is empty, and how that looks. The owner said that a scene has a title, tags and a summary, and that its main text can be written too.
- How Staves draws strengths of 0 and below, plain points and lines in place of a musical look, and that negative ones count by their size in the overall energy. The owner said what Staves is for, and gave the themes of Cinderella as an example.
- Where the verb of a link shows and is changed, that it can be any words, and that the field suggests verbs already used in the story. The owner said that it is an optional label on the link.
- How icons, descriptions and strengths are saved, and where a strength can be changed.
- The limits for speed and size in [Rules for every view](common-rules.md#speed-and-safety).
- That `Escape` closes one thing at a time.
- How to show story colours in [Neon](appearance.md#story-colours-in-neon). The prototype has a rule for changing any colour, which isn't repeated here.

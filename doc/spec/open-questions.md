# Open questions

What is still to be decided, what was inferred, and how this differs from the prototype.

## Still open

Nobody has decided these. Ask the owner before building the parts that depend on them.

1. **Threads.** If a thread is a kind of tag, what happens to its Start, Step and End, to being resolved, and to the Threads view? Setup and payoff are kinds of tag, while a thread's Start and End are saved as `setup` and `payoff`. Are they the same idea?
2. **The range of strengths.** How high and how low can one go, and in what steps? The intensity of a thread goes from 1 to 5 in halves.
3. **A link whose strength was never set.** A thread's link without an intensity is drawn at 3, but a tag's link has a strength of 1. If threads become tags, which one holds?
4. **Kinds.** Must every tag have one? Can the author add kinds? Can a kind carry more than its name, as a "kind of a kind"?
5. **The warning about a tag that never matters.** Where does it show? Does a later strength below zero count as mattering? Can the author dismiss it?
6. **Staves.** How is the choice of tags made? How are zero and strengths below it drawn, and do they have a sound? Does the overall energy add up tags too?
7. **Tagging from the text.** Tags found in the text get a strength of 1. Is that right for a name that is only mentioned?
8. **Major turning points.** A scene can [have the mark](story-model.md#major-turning-point), but nothing sets it. How does the author do that, or is a turning point a kind of tag?
9. **Following a tag.** Does it work in every view, or is it a view of its own? Can several tags be followed at once?
10. **Links between ideas.** Does the explanation of a label belong to one [link](ideas.md#linking-ideas), or to every link with that label? Has a link a direction, as in "A creates B"? A link carries over when both ideas are promoted. Does it then show between the tags or scenes, or stay in the background?
11. **Types of ideas and kinds of tags.** Ideas are Place, Person, Event, Object or Theme. Tags have [kinds](story-model.md#what-a-tag-has), such as Character, Object and Theme. Are they the same list, and does a promoted idea give its type to the tag? Until this is decided, the new tag has no kind.
12. **The format of the data structure.** What is it written in, and how are its rules checked? What does the writer save and open: the data structure, the Markdown, or both?
    - **The owner's leading idea,** not decided: the saved file is a TypeScript program that defines the story, and the Markdown is its compiled version.
    - **A trade-off to weigh,** which is this specification's view and not the owner's: if the file is run as a program, opening someone else's story runs their code, which goes against the rule that [nothing from a file is run](common-rules.md#speed-and-safety). The app also couldn't reliably save changes back into a file with logic of its own. A file in the syntax of TypeScript that holds only typed declarations, and is read without being run, would avoid both. Which of the two is meant?
13. **The outline in Markdown.** Which parts of the plan does it show: summaries, tags and strengths, threads, notes, text that is written already? What are its headings: parts, chapters, scenes?
14. **Importing into an open story.** Reading Markdown back in is an [import](starting-a-story.md#importing-an-existing-story) that works out the structure, not an exact reverse. When a story is already open, does the import match its scenes, for example after someone filled in the outline, or does it always start a new story?
15. **Writing with an AI.** Does it happen in the app, or outside it with the exported Markdown? Writing in the app would send the story to a service, while today [nothing is sent anywhere](common-rules.md#speed-and-safety).
16. **Working out the structure of an existing story.** It makes the [scenes, tags and chapters](starting-a-story.md#importing-an-existing-story). Does it also place the scenes on the wheel, which is likely, and infer the strength of each link? What becomes of a source with neither acts nor chapters, or with both? What does the reading? An AI is likely, but the owner hasn't chosen, and it could mean sending the story to a service. Which kinds of file can it read?
17. **A blank canvas.** Is it entirely empty, or does it have the standard beats? The owner said both that a story starts with the standard beats and that one can start from a blank canvas. Until this is decided, [Start Over](page-frame.md#start-over) offers both.
18. **The [kind of story](story-model.md#kind-of-story).** The owner's examples are a novel, a novella, a short story, a play and a solo speech. Are there others? What does each call its divisions, and which other words does it change? How does it guide importing and writing? Does it suggest a word goal? Does an import work out the kind?
19. **[Settings](page-frame.md#settings).** Story settings hold the kind of story, and System settings the skin. What else belongs in each? Which other buttons move from the top, and does Set up become a part of System settings?
20. **[Skins](appearance.md#skins).** Which come first, and what does each look like? Do Paper and Neon keep the same layout as each other?

## Differences from the prototype

The owner asked for these:

- **Tags** have an icon, a description, and a strength in each scene. There is a warning for what never matters, Staves plots any tags, and one tag can be followed. In the prototype a tag was only on a scene or not.
- **A scene stays where the author puts it** on the wheel. The prototype spread all scenes evenly after every change.
- **Start and End of a thread** always follow the order of the story. In the prototype they could end up the wrong way round.
- **Ideas** can become tags, and stay linked to what they became. In the prototype they could only become scenes, or be added to one, and nothing joined the two afterwards. Ideas can also be linked to each other, with labels.
- **A formal data structure** is the record, and the Markdown is an outline made from it. In the prototype, one file in the style of Markdown was both.
- **Stories saved by the prototype,** or by the version built from it, don't open in the new app. Characters, themes and labels from an earlier way of tagging, which only came from such files, are gone.
- **Any existing story** can be imported, and the app works out its structure. The prototype could only bring in text that had a heading for each scene.
- **Story settings and System settings** are two separate places. In the prototype the look had buttons at the top.
- **Skins** can be added, and can differ radically, also in fonts and sizes. The prototype had two fixed looks, Paper and Neon.
- **The kind of story** is a setting, which decides words such as "act" or "chapter". The prototype always said "chapter".
- **Unplaced scenes** have a column of their own in Overview. In the prototype they were in a part of each chapter's column.

### Faults that aren't repeated

- Start Over and Clear Threads said that they couldn't be undone. They can.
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

- How a scene gets its [place on the wheel](story-model.md#places-on-the-wheel) when the author doesn't choose one, how dragging and splitting work, how places are saved, and that wheels [by chapter](wheel.md#by-chapter) are evenly spread. The owner decided that a story starts with the standard beats, that beats can be split and inserted, that they needn't line up after one is deleted, that the author decides where each goes, and that one circle is the entire book.
- The details of the ["Unplaced" column](scenes.md#overview): one for all chapters, last, always in sight, and naming each scene's chapter.
- The details of [promoting an idea](ideas.md#promoting-an-idea): what is copied, that the idea then goes to Used, where the link shows and how it is saved. The owner decided that an idea can be promoted into a scene or a tag from its right-click menu, that it keeps the link, and that other targets may follow.
- How links between ideas are made, changed and shown, and what merging, parking and deleting do to them. The owner decided that ideas can be linked, that links can have labels, and that a label's meaning can be explained.
- That every feature works in every skin. The owner decided only that skins can be radically different, and that things needn't stay in the same place.
- The word "skin". The owner said that the appearance should be skinnable, and apart from the themes of a story.
- That changing the [kind of story](story-model.md#kind-of-story) leaves the author's own words alone, and that a story without one uses the words of a novel.
- The names "Load story", "Save story" and "Export Markdown", and the messages about saving. The prototype said "Import .md" and "Export .md".
- How icons, descriptions and strengths are saved, and where a strength can be changed.
- [Why each view is there](how-views-relate.md#why-each-one-is-there), except for the Wheel, Staves, Scenes, Tags and Ideas.
- The limits for speed and size in [Rules for every view](common-rules.md#speed-and-safety).
- That `Escape` closes one thing at a time.
- How to show story colours in [Neon](appearance.md#story-colours-in-neon). The prototype has a rule for changing any colour, which isn't repeated here.

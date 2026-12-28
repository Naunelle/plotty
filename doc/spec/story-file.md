# Story file format

This is the format of the stories saved so far, by the prototype and the version built from it: one UTF-8 text file in the style of Markdown, with the extension `.md`. Fields for what is new, such as the strength of a tag, are added here so that nothing is forgotten.

In the new app, the record of a story is a [formal data structure](data-and-markdown.md), and this format isn't that structure. Whether the app must open these files is [open](open-questions.md#still-open). If it must, this page is an exact contract: every one of them opens, and nothing in it is lost.

What each value means is in [Story model](story-model.md). All examples are made up.

## Overall layout

```text
# STORY PLOT DATA

## FormatVersion
- 2

## Title
- The Lighthouse

## Chapters
- ch1 | Arrival
- ch2 | The storm

…more sections…

## Cards

### Mara lands
- id: s1
- chapterId: ch1
…more fields…
- tags:

---

```

Rules for writing:

1. The first line is `# STORY PLOT DATA`, then an empty line.
2. Sections follow in the order of the table below. Each is `## Name`, then one line per item starting with `- `, then one empty line.
3. A section with no items is still written as its heading alone, followed by two line breaks after the heading line. Sections marked "omit if empty" are left out instead.
4. Lines end with a line feed.

Rules for reading:

1. Accept both LF and CRLF line ends.
2. Split the file at lines matching `## ` plus a name. Section names are compared without regard to capitals. Ignore anything before the first section.
3. Accept sections in any order. A missing section takes its default. Ignore a section whose name is unknown.
4. An item line is `-`, at least one space, and a value. Skip lines that don't fit and items whose value is blank.
5. Fields on one line are separated by `|`. Remove spaces around each field, except where the table says otherwise.
6. Never fail on a damaged value. Use the stated fallback for it and go on.

## Versions

`FormatVersion` says which escaping rules the file uses. Files from the prototype have no such section, and are version 1. Version 2 was added later, because version 1 can't keep some characters apart. New files say `2`. A file with no `FormatVersion` section is version 1 and must be read by the version 1 rules. Because the version affects everything after it, it is always the first section.

If the rules ever have to change, add a new version number and keep reading the older ones. A file from a version that is newer than 2 is read by the version 2 rules.

### Escaping in version 2

These replacements are made when writing, and reversed when reading in one pass from left to right:

| Character             | Written as |
| --------------------- | ---------- |
| `\`                   | `\\`       |
| line feed             | `\n`       |
| carriage return       | `\r`       |
| U+2028 line separator | `\L`       |
| U+2029 paragraph sep. | `\P`       |
| <code>&#124;</code>   | `\p`       |

- **Line text** uses every row except the last. It is for a value that has the rest of the line to itself, so `|` stays as it is.
- **Field text** uses every row. It is for a value that shares its line with others.
- When reading, undo all six in both kinds. A backslash before any other character stays as it is.

### Escaping in version 1

- A line feed was written as `\n`. When reading, every `\n` becomes a line feed. Nothing else was escaped, and backslashes have no other meaning.
- Four kinds of value had no escaping at all and are read exactly as they stand: the items of `Characters`, `Themes`, `Threads` and `TagTypes`, and the kind of a label on a scene.

### URL encoding

Some values are percent-encoded as UTF-8 in both versions, in the way of JavaScript's `encodeURIComponent`: everything is encoded except letters, digits and `- _ . ! ~ * ' ( )`. If a value can't be decoded, use it as it stands, except where stated.

## Sections

In this order. "Line", "field" and "URL" name the escaping above.

| Section                 | One item is                                                                                   | Default if missing                |
| ----------------------- | --------------------------------------------------------------------------------------------- | --------------------------------- |
| `FormatVersion`         | a whole number                                                                                | version 1                         |
| `Title`                 | title (line). One item                                                                        | empty                             |
| `Chapters`              | id, title (field)                                                                             | one new chapter named "Chapter 1" |
| `ChapterColors`         | chapter id, colour. Only chapters that have one                                               | none                              |
| `Characters`            | name (line). See "Old data"                                                                   | none                              |
| `Themes`                | name (line). See "Old data"                                                                   | none                              |
| `Threads`               | thread name (line)                                                                            | none                              |
| `ThreadNotes`           | thread name (field), note (line). One item for every thread                                   | no notes                          |
| `ThreadColors`          | thread name (field), colour. Only chosen colours                                              | automatic colours                 |
| `ThreadResolved`        | thread name (line). Only resolved threads                                                     | none                              |
| `ThreadLanes`           | thread name (field), whole number. Only threads that have one                                 | none                              |
| `TagTypes`              | kind of label (line). See "Old data"                                                          | the kinds used on scenes          |
| `Tags`                  | id, name (URL), kind (URL), colour, other names, icon (URL), description (URL), extra fields… | none. Omit if empty               |
| `TagRefs`               | text (URL), mode, candidate tag ids                                                           | none. Omit if empty               |
| `TagResolutions`        | scene id, reference text (URL), tag id or nothing                                             | none. Omit if empty               |
| `CircleStages`          | label (line). Exactly 8 items                                                                 | the standard 8                    |
| `CircleStagesHidden`    | `true` or `false`                                                                             | `false`                           |
| `Dichotomy`             | label (line). Exactly 8 items                                                                 | the standard 8                    |
| `DichotomyHidden`       | `true` or `false`                                                                             | `false`                           |
| `DichotomyMiddleHidden` | `true` or `false`                                                                             | the same as `DichotomyHidden`     |
| `WordGoal`              | whole number, or nothing                                                                      | no goal                           |
| `ChapterNotes`          | chapter id, note (line). Only notes that contain text                                         | none                              |
| `BookNotes`             | note (line). One item                                                                         | empty                             |
| `Parts`                 | id, name (field), chapter ids                                                                 | none                              |
| `PartNotes`             | part id, note (line). Only notes that contain text                                            | none                              |
| `Ideas`                 | see below                                                                                     | none. Omit if empty               |
| `Cards`                 | the scenes. See below                                                                         | none                              |

Details:

- **Lists inside a field** (other names of a tag, candidate tag ids, chapter ids) are separated by `,` with no spaces. Each other name is URL-encoded by itself, so a comma in a name can't be confused with a separator.
- **Colours** are `#rrggbb`. In `ChapterColors`, ignore an item with any other value.
- **Chapters** with an id but no title use the id as the title.
- **Notes** in `ThreadNotes`, `ChapterNotes` and `PartNotes` run to the end of the line and may contain `|`. Split at the first `|` only. In `BookNotes`, only one space after the `-` is a separator, so spaces at the start of the note survive.
- **`CircleStages` and `Dichotomy`** with any number of items other than 8 are replaced by the standard labels as a whole.
- **The icon and description** of a tag are missing in older files, and are then empty. They are written only if one of them has a value or extra fields follow.
- **`TagRefs`** modes are `ignore`, `review` and `assign`. Read anything else as `ignore`.
- **`TagResolutions`** with nothing for the tag id means that the writer chose "Neither".
- **`WordGoal`**: keep only the digits. No digits means no goal.
- **Extra fields** at the end of a tag, a tag link or an idea come from versions of the app that know more than this one. Keep them in order and write them back.
- **Parts** that name chapters which don't exist lose those ids. A part left with no chapters is dropped, and an empty part is never written.

Example of the tag sections:

```text
## Tags
- t1 | Mara%20Quill | Character | #d6e4f7 | Mara,Miss%20Quill
- t2 | Lighthouse | Place | #d8eed8 |

## TagRefs
- the%20keeper | review | t1

## TagResolutions
- s4 | the%20keeper | t1
- s7 | the%20keeper |
```

### Ideas

One line for each idea, in the order of the board's grid. Fields are separated by exactly space, `|`, space, and are:

1. id
2. type: `Place`, `Person`, `Event`, `Object` or `Theme`. Keep another value, and show it as an Event
3. horizontal position, a whole number
4. vertical position, a whole number
5. status: `board`, `parked` or `used`. Read anything else as `board`
6. text (URL)
7. note (URL)
8. drawing, encoded as described in [Ideas](ideas.md#how-a-drawing-is-saved)
9. colour as `#rrggbb`, or nothing
10. links, separated by `,`. Each is `scene:` or `tag:` and an id, such as `tag:t2`. Keep a link of another kind as it is, and ignore one whose scene or tag doesn't exist
11. any extra fields

Fields 9 and later are written only if one of them has a value.

```text
## Ideas
- i1 | Place | 120 | 80 | board | A%20lamp%20that%20never%20goes%20out |  |
```

### Kind of story

The [kind of story](story-model.md#kind-of-story) needs a section of its own. A file without it uses the words of a novel. Its values can be fixed once the list of kinds is decided.

### Links between ideas

[Links between ideas](ideas.md#linking-ideas), with their labels and explanations, need a section of their own, left out when there are none. Its fields can be fixed once it is decided whether an explanation belongs to one link or to a label, and whether links have a direction. See [Open questions](open-questions.md#still-open).

### Scenes

`## Cards` is followed by an empty line, then the scenes in the order of the story's scene list. Each scene is:

```text
### Mara lands
- id: s1
- chapterId: ch1
- act: 1
- gapIndex:
- major: false
- color: #86a6e4
- words: 1240
- wordTarget:
- stickers: q,t:check%20tide
- trackAngle:
- wheelPlace: 0 45
- placeholder: What change turns the plot?
- text: <p>Mara rows ashore at dusk.</p>
- notes:
- draft: <p>The oars bit <mark data-n="n4k2p9">cold water</mark>.</p>
- critique:
  - {"id":"n4k2p9","text":"Too soon?","thread":"The debt","quote":"cold water"}
- tags:
  - Thread | setup | The debt | 3.5 |  | viaNote
  - TagLink | t1 | Mara |

---

```

The heading holds the scene's title (line). After the last field come an empty line, `---` and an empty line. An empty value still has the space after the colon.

| Field         | Value                                                                                                                                | When reading                                                 |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------ |
| `id`          | the scene's id                                                                                                                       | make a new id if it is missing                               |
| `chapterId`   | id of its chapter                                                                                                                    | if empty, use the first chapter                              |
| `act`         | `1` if the scene is placed, nothing if it is unplaced. The name is left over, and isn't about acts                                   | any number other than 0 means placed                         |
| `gapIndex`    | nothing. Not used any more                                                                                                           | keep a whole number if there is one                          |
| `major`       | `true` or `false`: a major turning point                                                                                             | only `true` is true                                          |
| `color`       | chosen colour, or nothing                                                                                                            | nothing means automatic                                      |
| `words`       | number of words, or nothing                                                                                                          | keep only digits. If empty and there is text, count the text |
| `wordTarget`  | target number of words, or nothing                                                                                                   | keep only digits                                             |
| `stickers`    | stamps, separated by `,`. Omit the field if there are none                                                                           | ignore unknown stamps                                        |
| `trackAngle`  | place on the wheel's outer track, in degrees, or nothing                                                                             | nothing if it isn't a number                                 |
| `wheelPlace`  | a placed scene's start and width on the wheel, in degrees from the top, separated by a space. Omit the field if there is none        | see below                                                    |
| `placeholder` | the scene's own prompt (line)                                                                                                        | if empty, use "What change turns the plot?"                  |
| `text`        | the summary (line), as rich text                                                                                                     |                                                              |
| `notes`       | the scene's Jotter notes (line), as rich text                                                                                        |                                                              |
| `draft`       | the scene's text (line), as rich text. The name of the field says nothing about the state of the text. Omit the field if it is empty |                                                              |
| `critique`    | passage notes, one JSON object per line. Omit the field if none                                                                      | skip a line that isn't valid JSON or has no `id`             |
| `tags`        | threads and tags, one per line. Always written                                                                                       |                                                              |

Fields may be read in any order. Ignore fields with other names. Items of a list are indented by two spaces and start with `- `.

**Places on the wheel** aren't in older files, which must still open.

- The start is from 0 up to 360, and the width is above 0. Together they are at most 360. Write up to 6 decimals, without zeros at the end.
- If no placed scene has a place, use the [even spread](story-model.md#even-spread). Until a placed scene is added, moved or removed, don't write places, so that an old file stays the same. After that, write them for every placed scene.
- Go through the placed scenes in story order. Drop a place that is damaged, or that begins before the end of the one before it, allowing for a difference of 0.001. Then give scenes without one a place by the rules in [Story model](story-model.md#places-on-the-wheel).
- Ignore the place of an unplaced scene.
- The version stays 2, because older readers skip a field they don't know. They lose the places if they save the file again.

**Stamps** are a letter, and for the text stamp optionally `:` and its words (URL). The letters are `q` Question, `f` Fix, `k` Keep, `s` Star, `r` Rewrite and `t` Text.

**Passage notes** have four text values: `id`, `text` (rich text), `thread` (a thread name or empty) and `quote` (the passage as plain text). A missing value is empty.

**Threads and tags** start with their kind:

- `Thread | role | thread name (field) | intensity | comment (URL) | viaNote`
  - The role is `setup` for Start, `step` for Step or `payoff` for End. It follows from the order of the scenes, so [work it out again](story-model.md#roles) when reading.
  - Intensity is 1 to 5 in steps of 0.5, or nothing. Round to the nearest half, and drop a value outside that range.
  - The comment is written if there is one, or if `viaNote` follows. Drop a comment that can't be decoded.
  - `viaNote` is written only for a scene that joined the thread because of a passage note.
- `TagLink | tag id | passage (URL) | comment (URL) | strength | extra fields…`
  - The strength is a number, which can be zero or negative. If it is missing, empty or not a number, it is 1. The strength is written only if it isn't 1 or if extra fields follow.
- Any other kind is an old label: `kind (field) | name (field) | direction | note (field)`, where the direction is `up` or `down`.

Ids for threads and tag links on a scene aren't saved. Make new ones when reading.

## Rich text

Summaries, scene texts and all notes are either plain text or a small set of HTML. The value counts as HTML if it contains an opening or closing tag of one of these: `p b i u br mark span ul ol li`. Otherwise it is plain text, where an empty line separates paragraphs and a single line break stays a line break.

Only these forms are ever written:

| Form                                      | Meaning                                                    |
| ----------------------------------------- | ---------------------------------------------------------- |
| `<p>…</p>`                                | a paragraph                                                |
| `<br>`                                    | a line break                                               |
| `<b>`, `<i>`, `<u>`                       | bold, italic, underlined                                   |
| `<ul>`, `<ol>`, `<li>`                    | lists, which can be nested. An item holds lines, not `<p>` |
| `<span style="color:#rrggbb">`            | text colour                                                |
| `<span style="background-color:#rrggbb">` | highlight                                                  |
| `<mark data-n="noteid">`                  | the passage of a note. Only in a scene's text              |

`&`, `<` and `>` in text are written as `&amp;`, `&lt;` and `&gt;`.

**Clean the HTML in a file.** Before it is used, reduce it to the forms above. The rules are in [Writing text](writing-text.md#cleaning-rich-text). HTML that has no text in it becomes empty.

## Finishing a file that was read

After all sections are read:

1. If there are no chapters, make one named "Chapter 1".
2. Give scenes without a chapter the first chapter.
3. Fill in missing word counts from the text.
4. Clean the parts, as described above.
5. Work out the roles of threads.

## Files that are too old

A file is from before chapters replaced acts if any line starts with `- act:` and a number whose first digit is 2 to 9, or if any line starts with `- legacyAct:`. Don't open it. Show the message in [The page around the views](page-frame.md#import) and keep the open story.

Some old files have a list field named `values` on scenes. Skip it and its items.

## Old data

`Characters`, `Themes`, `TagTypes` and the old labels on scenes come from an earlier way of tagging. Characters and themes are now [tags](story-model.md#tags). The app offers no way to make entries in the old lists, but it reads them, writes them back unchanged, and Find & replace searches them.

## Checks

- Writing a story, reading it and writing it again gives the same file, byte for byte.
- A story with `|`, `\`, line breaks and the text `\n` in every title, name and note comes back unchanged.
- A version 1 file that contains the text `\n` in a title opens with a line break there.
- A file without `wheelPlace` opens with its scenes spread evenly, and exporting it at once gives the same file.
- A file with unknown sections, unknown fields and damaged lines opens, and everything that can be understood is there.
- A file with a script, an event handler or an image in any rich text opens, runs nothing and loads nothing.

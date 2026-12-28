# Wanted: a new design for tags

This is a [wanted change](wanted-changes.md), and not what the app does now. How tags work today is in [Story model](story-model.md#tags) and [Tags](tags.md). The owner described the design in conversation, and is still adding to it.

**Why:** tags are the main way to describe a scene. With a strength on each link, they can also show how something runs through the story, where it is turned against itself, and what is set up and then forgotten.

## What a tag is

A tag is a thing with a name.

| It has            | What it is                                                                                     | Today                                          |
| ----------------- | ---------------------------------------------------------------------------------------------- | ---------------------------------------------- |
| **A name**        | What it is called                                                                              | The same                                       |
| **An icon**       | A single symbol from Unicode. A tag needn't have one                                           | Missing                                        |
| **A description** | What it is or means                                                                            | Missing. Only a link can have a comment        |
| **A kind**        | Obvious ones are character, emotion, scene type, setup, payoff and object. A theme is also one | A type, which is any word and only groups tags |

## Linking a tag to a scene

A new tag isn't linked to any scene. A scene can have any number of tags, or none. Each link has a **strength**, which is 1 unless the author changes it.

| Link           | What it says                                                                 | Example                                                                                      |
| -------------- | ---------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| **None**       | The tag has nothing to do with the scene                                     |                                                                                              |
| **Above zero** | The tag is at work in the scene. A higher number is stronger                 | "Kindness repaid" where someone kind is rewarded                                             |
| **Zero**       | It is clearly referenced and in view, but plays no part in the narrative yet | A gun on the wall in the first act                                                           |
| **Below zero** | The tag works against itself                                                 | "Kindness repaid" where someone is penalised for their kindness, which may be dramatic irony |

So zero isn't the same as no link, and the two must look different.

## A gun that never fires

This is the idea known as Chekhov's gun: what is shown should matter in the end. The app warns about a tag that is linked at zero and never matters in a later scene. From the point of view of the narrative, that is a sort of bug.

## Staves

[Staves](staves.md) plots the strength of tags over the story, from beginning to end. The author chooses which tags to see. Today it plots only threads.

## Threads

The direction is that a [thread](threads.md) becomes one kind of tag, and no longer a thing of its own. This is less settled than the rest.

## Still open

Nobody has decided these. Ask the owner before building the parts that depend on them.

1. **Threads.** If a thread is a kind of tag, what happens to its Start, Step and End, to being resolved, and to the Threads view? Setup and payoff are named as kinds of tag, while Start and End are saved as `setup` and `payoff` on the links of a thread today. Are they the same idea?
2. **The range of strengths.** How high and how low can one go, and in what steps? Today the intensity of a thread goes from 1 to 5 in halves.
3. **Old intensities.** A thread's link without an intensity is drawn at 3 today, but a new link would have a strength of 1. What do old files show?
4. **Kinds.** Must every tag have one? Can the author add kinds? Can a kind carry more than its name, as a "kind of a kind"?
5. **The warning.** Where does it show? Does a later strength below zero count as mattering? Can the author dismiss it?
6. **Staves.** How are zero and strengths below it drawn, and do they have a sound?
7. **Tagging from the text.** Tags found in the text would get a strength of 1. Is that right for a name that is only mentioned?
8. **Old labels.** Some old files have labels made of a kind, a character and a direction, up or down, such as an emotion of one character that goes down. The app [keeps them](story-file.md#old-data) but doesn't show them. Should they become tags with a strength above or below zero?

The [story file](story-file.md) has no place yet for an icon, a description or a tag's strength. Files without them must still open.

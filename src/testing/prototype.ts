import * as React from "react";
import html from "../../prototype/story-shape.html?raw";
import * as cards from "../model/cards.ts";
import * as colours from "../model/colours.ts";
import * as draftImport from "../model/draftImport.ts";
import * as drafts from "../model/drafts.ts";
import * as id from "../model/id.ts";
import * as ideas from "../model/ideas.ts";
import * as links from "../model/links.ts";
import * as palettes from "../model/palettes.ts";
import * as stickers from "../model/stickers.ts";
import * as structure from "../model/structure.ts";
import * as words from "../model/words.ts";
import * as autosave from "../storage/autosave.ts";
import * as markdown from "../storage/markdown.ts";
import * as preferences from "../storage/preferences.ts";
import { pasteHtml } from "../storage/sanitize.ts";
import { oldNames } from "./oldNames.ts";

// These are new.
const { blankCard: _blankCard, isStarter: _isStarter, ...cardNames } = cards;
const { hslToHex: _hslToHex, ...colourNames } = colours;
const {
  draftPieces: _draftPieces,
  hasMark: _hasMark,
  withoutMark: _withoutMark,
  withWords: _withWords,
  ...draftNames
} = drafts;
const {
  matchByTitle: _matchByTitle,
  matchedScenes: _matchedScenes,
  sectionsFromFiles: _sectionsFromFiles,
  ...importNames
} = draftImport;
const { linkLabel: _linkLabel, ...linkNames } = links;

/** Everything ported so far, by the name it has in the prototype. */
export const port = {
  ...cardNames,
  ...colourNames,
  ...importNames,
  ...draftNames,
  ...id,
  ...ideas,
  ...linkNames,
  ...palettes,
  ...stickers,
  ...structure,
  ...words,
  ...autosave,
  ...markdown,
  ...preferences,
  pasteHtml,
  ...oldNames,
};

export type Port = typeof port;

/**
 * Runs the prototype's own script and returns its version of the ported names.
 * Special reason for `new Function`: the prototype is one untyped script inside
 * an HTML file, and running it is the only way to compare against the original.
 */
export function loadPrototype(names: string[]): Port {
  const start = html.lastIndexOf("<script>") + "<script>".length;
  const script = html.slice(start, html.lastIndexOf("</script>"));
  const reactDom = { createRoot: () => ({ render: () => {} }), createPortal: () => null };
  // The type is a claim, not a check: the prototype has no types, and the tests
  // that use it are what check it.
  // oxlint-disable-next-line typescript/no-implied-eval, typescript/no-unsafe-type-assertion
  const run = new Function("React", "ReactDOM", `${script}\nreturn { ${names.join(", ")} };`) as (
    react: object,
    reactDom: object,
  ) => Port;
  // The neon look replaces React.createElement, so the script gets its own copy.
  return run({ ...React }, reactDom);
}

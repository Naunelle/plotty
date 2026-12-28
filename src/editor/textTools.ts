/*
 * What toolbars and the Colours window can do to selected text. Small fields use
 * the browser's own editing, and the page for a scene's text uses Tiptap.
 */
import type { Editor } from "@tiptap/react";
import { DEFAULT_TEXT_COLOURS } from "../model/colours.ts";
import * as commands from "./commands.ts";

export interface TextTools {
  bold: () => void;
  italic: () => void;
  underline: () => void;
  bulletList: () => void;
  numberedList: () => void;
  clearFormat: () => void;
  colour: (hex: string) => void;
  highlight: (hex: string) => void;
}

/** The colour that takes a highlight away. */
export const NO_HIGHLIGHT = "transparent";

function fieldTools(field: HTMLElement): TextTools {
  const inField = (command: () => unknown) => {
    field.focus();
    command();
  };
  return {
    bold: () => inField(commands.bold),
    italic: () => inField(commands.italic),
    underline: () => inField(commands.underline),
    bulletList: () => inField(commands.bulletList),
    numberedList: () => inField(commands.numberedList),
    clearFormat: () => inField(commands.clearFormat),
    colour: (hex) => inField(() => commands.colourText(hex)),
    highlight: (hex) => inField(() => commands.highlightText(hex)),
  };
}

export function pageTools(editor: Editor): TextTools {
  const change = () => editor.chain().focus(null, { scrollIntoView: false });
  return {
    bold: () => change().toggleBold().run(),
    italic: () => change().toggleItalic().run(),
    underline: () => change().toggleUnderline().run(),
    bulletList: () => change().toggleBulletList().run(),
    numberedList: () => change().toggleOrderedList().run(),
    // By name, because a note's highlight is a mark too and has to stay.
    clearFormat: () =>
      change().unsetBold().unsetItalic().unsetUnderline().unsetMark("textStyle").run(),
    colour: (hex) =>
      DEFAULT_TEXT_COLOURS.includes(hex.toLowerCase())
        ? change().unsetColor().run()
        : change().setColor(hex).run(),
    highlight: (hex) =>
      hex === NO_HIGHLIGHT
        ? change().unsetBackgroundColor().run()
        : change().setBackgroundColor(hex).run(),
  };
}

/** Tiptap puts the editor on the element it makes. */
const hasEditor = (element: HTMLElement): element is HTMLElement & { editor: Editor } =>
  "editor" in element && !!element.editor;

export const toolsFor = (element: HTMLElement): TextTools =>
  hasEditor(element) ? pageTools(element.editor) : fieldTools(element);

/** The tools for the text that holds the selection. Null when that isn't formatted text. */
export function toolsAtSelection(): TextTools | null {
  const element = commands.selectedRichText();
  return element && toolsFor(element);
}

/*
 * What can be done to formatted text in small fields. Everything else in the app goes
 * through here, because browsers offer this only as the deprecated document.execCommand.
 * Each command works on the selection, and the browser then tells the field that
 * holds it with an "input" event.
 */
const run = (command: string, value?: string): boolean =>
  document.execCommand(command, false, value);

export const bold = () => run("bold");
export const italic = () => run("italic");
export const underline = () => run("underline");
export const bulletList = () => run("insertUnorderedList");
export const numberedList = () => run("insertOrderedList");
export const indent = () => run("indent");
export const outdent = () => run("outdent");
export const clearFormat = () => run("removeFormat");
export const colourText = (colour: string) => run("foreColor", colour);
export const insertHtml = (html: string) => run("insertHTML", html);
export const insertText = (text: string) => run("insertText", text);

/** Safari knows highlighting by another name. */
export const highlightText = (colour: string) =>
  run("hiliteColor", colour) || run("backColor", colour);

export const isInList = () =>
  document.queryCommandState("insertUnorderedList") ||
  document.queryCommandState("insertOrderedList");

const RICH_TEXT = "data-rich-text";

/** Marks an element as a field that these commands may change. */
export const richTextProps = { [RICH_TEXT]: "" };

/** The field that the selection starts in, if it holds formatted text. */
export function selectedRichText(): HTMLElement | null {
  const node = document.getSelection()?.anchorNode ?? null;
  const element = node instanceof Element ? node : node?.parentElement;
  return element?.closest<HTMLElement>(`[${RICH_TEXT}]`) ?? null;
}

export const hasSelectedText = () =>
  !!selectedRichText() && document.getSelection()?.isCollapsed === false;

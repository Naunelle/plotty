/* Turns the saved text of a scene into HTML for the editor, and back. */
import { draftToHtml } from "../model/drafts.ts";
import { cleanDraft, cleanPasted } from "./sanitize.ts";

const BLOCKS = "p, ul, ol, li";
const NESTED = ":is(ul, ol) > :is(ul, ol)";
const LISTS = new Set(["UL", "OL"]);

const isBlock = (node: Node | null) => node instanceof Element && node.matches(BLOCKS);

/** Browsers' own editing put lists straight inside lists. Each belongs to the item above it. */
function nestLists(body: HTMLElement): void {
  for (let list = body.querySelector(NESTED); list; list = body.querySelector(NESTED)) {
    const above = list.previousElementSibling;
    if (above) above.append(list);
    else list.replaceWith(...list.childNodes);
  }
}

/** Space between paragraphs isn't text. */
function dropSpaceBetweenBlocks(body: HTMLElement): void {
  for (const parent of [body, ...body.querySelectorAll("ul, ol")]) {
    for (const node of [...parent.childNodes]) {
      if (node.nodeType !== Node.TEXT_NODE || node.nodeValue?.trim()) continue;
      const isBetween = isBlock(node.previousSibling) || isBlock(node.nextSibling);
      if (isBetween || LISTS.has(parent.tagName)) node.remove();
    }
  }
}

/** A line break at the end of a paragraph only holds its line open. */
function dropLastBreaks(body: HTMLElement): void {
  for (const block of body.querySelectorAll("p, li")) {
    const last = [...block.childNodes].findLast((node) => !isBlock(node));
    if (last?.nodeName === "BR") last.remove();
  }
}

/** Leaves only structure that the editor can hold. */
function tidy(html: string): string {
  const { body } = new DOMParser().parseFromString(html, "text/html");
  nestLists(body);
  dropSpaceBetweenBlocks(body);
  dropLastBreaks(body);
  return body.innerHTML;
}

export const forPage = (draft: string | null | undefined): string =>
  tidy(cleanDraft(draftToHtml(draft)));

export const pastedForPage = (html: string): string => tidy(cleanPasted(html));

/** Text to save. An empty paragraph keeps its line wherever the text is shown. */
export const fromPage = (html: string): string =>
  cleanDraft(html).replaceAll("<p></p>", "<p><br></p>");

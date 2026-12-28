/* Passages: words in a scene's text that a note is about. */
import type { Editor } from "@tiptap/core";
import type { Node } from "@tiptap/pm/model";
import type { EditorState } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

export const PASSAGE_MARK = "passageNote";

/** How the passage of a note is shown. */
export interface PassageLook {
  /** The colour of the note's thread, if it has one. */
  colour: string | null;
  isSelected: boolean;
  isDimmed: boolean;
}

/** Every note of the text, by its id. */
export type PassageLooks = ReadonlyMap<string, PassageLook>;

export interface Passage {
  from: number;
  to: number;
  quote: string;
}

/** The selected words, or why a note can't be about them. */
export function selectedPassage({ doc, selection }: EditorState): Passage | { problem: string } {
  const { from, to, $from, $to } = selection;
  if (!$from.sameParent($to) || !$from.parent.isTextblock)
    return { problem: "Highlight within one paragraph" };
  const quote = doc.textBetween(from, to, " ", " ").trim();
  return quote ? { from, to, quote } : { problem: "Highlight some text first" };
}

/** Highlights a passage. Only the story's own undo takes it back, together with the note. */
export function markPassage({ state, view, schema }: Editor, { from, to }: Passage, id: string) {
  const mark = schema.marks[PASSAGE_MARK].create({ id });
  view.dispatch(state.tr.addMark(from, to, mark).setMeta("addToHistory", false));
}

interface Piece {
  id: string;
  from: number;
  to: number;
}

/** The pieces of text that are highlighted, in order. A passage with bold words in it has several. */
function highlighted(doc: Node): Piece[] {
  const pieces: Piece[] = [];
  doc.descendants((node, at) => {
    for (const mark of node.isInline ? node.marks : [])
      if (mark.type.name === PASSAGE_MARK)
        pieces.push({ id: String(mark.attrs.id), from: at, to: at + node.nodeSize });
  });
  return pieces;
}

/** Numbers the highlights in the order of the text, and shows whose they are. */
export function passageDecorations(doc: Node, looks: PassageLooks): DecorationSet {
  const pieces = highlighted(doc);
  const numbered = [...new Set(pieces.map((p) => p.id))].filter((id) => looks.has(id));
  const last = new Map(pieces.map((piece) => [piece.id, piece]));
  return DecorationSet.create(
    doc,
    pieces.map((piece) => {
      const { id, from, to } = piece;
      const look = looks.get(id);
      return Decoration.inline(from, to, {
        // An element of its own, because one highlight can be inside another.
        nodeName: "span",
        "data-passage": id,
        ...(look && last.get(id) === piece && { "data-number": `${numbered.indexOf(id) + 1}` }),
        ...(look?.colour && { style: `--thread: ${look.colour}` }),
        ...(look?.isSelected && { "data-selected": "true" }),
        ...(look?.isDimmed && { "data-dimmed": "true" }),
      });
    }),
  );
}

import { useEffect, useRef, type ComponentType } from "react";
import { hasSelectedText } from "../../editor/commands.ts";
import { NO_HIGHLIGHT, toolsAtSelection } from "../../editor/textTools.ts";
import { inScope, scopeIds } from "../../model/cards.ts";
import { HILITE_PALETTE, TEXT_COLOURS, WIDE_PALETTE } from "../../model/palettes.ts";
import type { Card, ChapterScope } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { coloursPlaceSetting } from "../../storage/settings.ts";
import { Button } from "../../ui/Button.tsx";
import { useCorner } from "../../ui/useCorner.ts";
import type { ColourMode } from "../workspace/useColours.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./ColoursWindow.module.css";
import { Palette } from "./Palette.tsx";
import { Recolour } from "./Recolour.tsx";

interface ModeProps {
  scope: ChapterScope;
}

interface Mode {
  id: ColourMode;
  label: string;
  component: ComponentType<ModeProps>;
}

const START = () => ({ left: Math.max(8, window.innerWidth - 300), top: 150 });

const SCENE: Mode = { id: "scene", label: "Scene", component: SceneColours };

/** Views that show something else than scenes, and what the first tab colours there. */
const INSTEAD_OF_SCENES: Record<string, Mode> = {
  Ideas: { id: "scene", label: "Idea", component: IdeaColours },
};

const OTHER_MODES: Mode[] = [
  { id: "chapter", label: "Chapter", component: ChapterColours },
  { id: "text", label: "Text", component: TextColours },
  { id: "highlight", label: "Highlight", component: HighlightColours },
];

/** Colours scenes or ideas, chapters and selected text. */
export function ColoursWindow({ scope, view }: ModeProps & { view: string }) {
  const modes = [INSTEAD_OF_SCENES[view] ?? SCENE, ...OTHER_MODES];
  const { colours } = useWorkspace();
  const place = useCorner(coloursPlaceSetting, START);
  const { mode, setMode, unpinChapter } = colours;

  // Choosing a chapter tab takes over from a chapter that was pointed out in Book.
  const lastScope = useRef(scope);
  useEffect(() => {
    if (lastScope.current !== scope) unpinChapter();
    lastScope.current = scope;
  }, [scope, unpinChapter]);

  useEffect(() => {
    if (mode !== "scene") return;
    const colourSelection = () => {
      if (hasSelectedText()) setMode("text");
    };
    document.addEventListener("selectionchange", colourSelection);
    return () => document.removeEventListener("selectionchange", colourSelection);
  }, [mode, setMode]);

  // Pressing a button here must not take the focus, because that would drop the selected text.
  useEffect(() => {
    const element = place.ref.current;
    const keepSelection = (e: MouseEvent) => e.preventDefault();
    element?.addEventListener("mousedown", keepSelection);
    return () => element?.removeEventListener("mousedown", keepSelection);
  }, [place.ref]);

  return (
    <section ref={place.ref} className={styles.window} style={place.style} aria-label="Colours">
      <header className={styles.title} title="Drag to move" {...place.title}>
        <h2>☰ Colours</h2>
        <Button title="Close the Colours window" aria-label="Close" onClick={colours.toggle}>
          ×
        </Button>
      </header>
      <div className={styles.modes}>
        {modes.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={id === mode} onClick={() => setMode(id)}>
            {label}
          </button>
        ))}
      </div>
      {modes
        .filter(({ id }) => id === mode)
        .map(({ id, component: Chosen }) => (
          <Chosen key={id} scope={scope} />
        ))}
    </section>
  );
}

/** One scene that was pointed out, or every selected one if it is among them. */
function useScenesToColour(scope: ChapterScope): Card[] {
  const { cards } = useStory();
  const { colours, focus, selection } = useWorkspace();
  const selected = cards.filter((c) => selection.ids.includes(c.id) && inScope(scope, c.chapterId));
  const single = cards.find((c) => c.id === colours.pinnedFor("scene"));
  if (single && !selected.includes(single)) return [single];
  if (selected.length) return selected;
  return focus.scene ? [focus.scene] : [];
}

function SceneColours({ scope }: ModeProps) {
  const project = useProject();
  const scenes = useScenesToColour(scope);
  const ids = scenes.map((c) => c.id);
  return (
    <Recolour
      names={scenes.map((c) => c.title || "Untitled")}
      kind="scenes"
      hint="Click a scene to choose what to recolour"
      colours={scenes.map((c) => c.customColor)}
      without="Automatic colour"
      withoutTitle="Go back to the colour from the scene's place in its chapter"
      onChoose={(customColor) =>
        project.update((s) => s.scenes.change(ids, (scene) => scene.with({ customColor })))
      }
    />
  );
}

function IdeaColours() {
  const project = useProject();
  const { ideas = [] } = useStory();
  const { ids } = useWorkspace().ideas;
  const chosen = ideas.filter((idea) => ids.includes(idea.id));
  return (
    <Recolour
      names={chosen.map((idea) => (idea.text || "Idea").slice(0, 40))}
      kind="ideas"
      hint="Click an idea to choose what to recolour"
      colours={chosen.map((idea) => idea.colour)}
      without="Automatic colour"
      withoutTitle="Go back to the colour of the idea’s type"
      onChoose={(hex) =>
        project.update((s) => s.ideas.change(ids, (idea) => idea.with({ colour: hex ?? "" })))
      }
    />
  );
}

function ChapterColours({ scope }: ModeProps) {
  const project = useProject();
  const { colours } = useWorkspace();
  const { chapters, chapterColors = {} } = useStory();
  const pinned = chapters.filter((ch) => ch.id === colours.pinnedFor("chapter"));
  const chosen = pinned.length ? pinned : chapters.filter((ch) => scopeIds(scope)?.includes(ch.id));
  const ids = chosen.map((ch) => ch.id);
  return (
    <Recolour
      names={chosen.map((ch) => ch.title || "Untitled chapter")}
      kind="chapters"
      hint="Choose a chapter tab, or press a chapter’s colour square in the Book view"
      colours={ids.map((id) => chapterColors[id])}
      without="No colour"
      withoutTitle="Take the colour off the chapter"
      onChoose={(hex) => project.update((s) => s.chapters.recolour(ids, hex))}
    />
  );
}

/* Text outside the fields for formatted text can't be coloured. */
const colour = (hex: string) => toolsAtSelection()?.colour(hex);
const highlight = (hex: string) => toolsAtSelection()?.highlight(hex);

function TextColours() {
  const names = new Map(TEXT_COLOURS.map(([name, hex]) => [hex, name]));
  return (
    <>
      <p className={styles.target}>Recolouring: selected text</p>
      <Palette rows={[[...names.keys()]]} names={names} current={null} onChoose={colour} />
      <hr className={styles.rule} />
      <Palette rows={WIDE_PALETTE} current={null} onChoose={colour} />
    </>
  );
}

function HighlightColours() {
  return (
    <>
      <p className={styles.target}>Highlighting: selected text</p>
      <Palette rows={HILITE_PALETTE} current={null} onChoose={highlight} />
      <Button
        title="Take the highlight off the selected text"
        onClick={() => highlight(NO_HIGHLIGHT)}
      >
        No highlight
      </Button>
    </>
  );
}

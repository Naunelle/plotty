import { useEffect } from "react";
import { colourText, hasSelectedText, highlightText, isInRichText } from "../../editor/commands.ts";
import { inScope, scopeIds } from "../../model/cards.ts";
import {
  HILITE_PALETTE,
  PASTEL_PALETTE,
  TEXT_COLOURS,
  WIDE_PALETTE,
} from "../../model/palettes.ts";
import type { Card, ChapterScope } from "../../model/types.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { coloursPlaceSetting } from "../../storage/settings.ts";
import { Button } from "../../ui/Button.tsx";
import { useCorner } from "../../ui/useCorner.ts";
import type { ColourMode } from "../workspace/useColours.ts";
import { useWorkspace } from "../workspace/workspace.ts";
import styles from "./ColoursWindow.module.css";
import { Palette } from "./Palette.tsx";

interface ModeProps {
  scope: ChapterScope;
}

const START = () => ({ left: Math.max(8, window.innerWidth - 300), top: 150 });

const MODES = [
  { id: "scene", label: "Scene", component: SceneColours },
  { id: "chapter", label: "Chapter", component: ChapterColours },
  { id: "text", label: "Text", component: TextColours },
  { id: "highlight", label: "Highlight", component: HighlightColours },
] as const satisfies { id: ColourMode; label: string; component: unknown }[];

/** Colours scenes, chapters and selected text. */
export function ColoursWindow({ scope }: ModeProps) {
  const { colours } = useWorkspace();
  const place = useCorner(coloursPlaceSetting, START);
  const { mode, setMode } = colours;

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
        {MODES.map(({ id, label }) => (
          <button key={id} type="button" aria-pressed={id === mode} onClick={() => setMode(id)}>
            {label}
          </button>
        ))}
      </div>
      {MODES.filter(({ id }) => id === mode).map(({ id, component: Mode }) => (
        <Mode key={id} scope={scope} />
      ))}
    </section>
  );
}

/** One scene that was pointed out, or every selected one if it is among them. */
function useScenesToColour(scope: ChapterScope): Card[] {
  const { cards } = useStory();
  const { colours, focus, selection } = useWorkspace();
  const selected = cards.filter((c) => selection.ids.includes(c.id) && inScope(scope, c.chapterId));
  const single = cards.find((c) => c.id === colours.pinned);
  if (single && !selected.includes(single)) return [single];
  if (selected.length) return selected;
  return focus.scene ? [focus.scene] : [];
}

/** The colour that all of them have, or null. */
const sharedColour = ([first, ...others]: (string | null | undefined)[]): string | null =>
  others.every((colour) => colour === first) ? (first ?? null) : null;

function SceneColours({ scope }: ModeProps) {
  const project = useProject();
  const scenes = useScenesToColour(scope);
  const [first] = scenes;
  const shared = sharedColour(scenes.map((c) => c.customColor));
  const recolour = (customColor: string | null) =>
    project.update((s) =>
      s.scenes.change(
        scenes.map((c) => c.id),
        (scene) => scene.with({ customColor }),
      ),
    );
  return (
    <>
      <p className={styles.target}>
        {scenes.length === 0
          ? "Click a scene to choose what to recolour"
          : `Recolouring: ${scenes.length === 1 ? first.title || "Untitled" : `${scenes.length} scenes`}`}
      </p>
      <Palette
        rows={PASTEL_PALETTE}
        current={shared}
        disabled={scenes.length === 0}
        onChoose={(hex) => recolour(hex === shared ? null : hex)}
      />
      <Button
        disabled={!scenes.some((c) => c.customColor)}
        title="Go back to the colour from the scene's place in its chapter"
        onClick={() => recolour(null)}
      >
        Automatic colour
      </Button>
    </>
  );
}

function ChapterColours({ scope }: ModeProps) {
  const project = useProject();
  const { chapters, chapterColors = {} } = useStory();
  const chosen = chapters.filter((ch) => scopeIds(scope)?.includes(ch.id));
  const [first] = chosen;
  const shared = sharedColour(chosen.map((ch) => chapterColors[ch.id]));
  const recolour = (colour: string | null) =>
    project.update((s) =>
      s.chapters.recolour(
        chosen.map((ch) => ch.id),
        colour,
      ),
    );
  return (
    <>
      <p className={styles.target}>
        {chosen.length === 0
          ? "Choose a chapter tab"
          : `Recolouring: ${chosen.length === 1 ? first.title || "Untitled chapter" : `${chosen.length} chapters`}`}
      </p>
      <Palette
        rows={PASTEL_PALETTE}
        current={shared}
        disabled={chosen.length === 0}
        onChoose={(hex) => recolour(hex === shared ? null : hex)}
      />
      <Button
        disabled={!chosen.some((ch) => chapterColors[ch.id])}
        title="Take the colour off the chapter"
        onClick={() => recolour(null)}
      >
        No colour
      </Button>
    </>
  );
}

/** Text outside the fields for formatted text can't be coloured. */
const onRichText = (change: (hex: string) => void) => (hex: string) => {
  if (isInRichText()) change(hex);
};

function TextColours() {
  const names = new Map(TEXT_COLOURS.map(([name, hex]) => [hex, name]));
  return (
    <>
      <p className={styles.target}>Recolouring: selected text</p>
      <Palette
        rows={[[...names.keys()]]}
        names={names}
        current={null}
        onChoose={onRichText(colourText)}
      />
      <hr className={styles.rule} />
      <Palette rows={WIDE_PALETTE} current={null} onChoose={onRichText(colourText)} />
    </>
  );
}

function HighlightColours() {
  const highlight = onRichText(highlightText);
  return (
    <>
      <p className={styles.target}>Highlighting: selected text</p>
      <Palette rows={HILITE_PALETTE} current={null} onChoose={highlight} />
      <Button
        title="Take the highlight off the selected text"
        onClick={() => highlight("transparent")}
      >
        No highlight
      </Button>
    </>
  );
}

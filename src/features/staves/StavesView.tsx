import { useCallback, useState } from "react";
import { SCALES, staveScore, TEMPO, type Score as Music } from "../../model/staveScore.ts";
import { isSameNote, staveChart } from "../../model/staves.ts";
import { Story } from "../../model/story.ts";
import type { ThreadPlace } from "../../model/story/intensities.ts";
import { useProject, useStory } from "../../state/useProject.ts";
import { ContextMenu } from "../../ui/ContextMenu.tsx";
import { HelpNote } from "../../ui/HelpNote.tsx";
import { MOD_NAME } from "../../ui/keys.ts";
import { clearsOnEmptySpace } from "../scenes/emptySpace.ts";
import { TagFilterNote } from "../tags/TagFilterNote.tsx";
import type { ViewProps } from "../views/views.ts";
import { Playhead } from "./Playhead.tsx";
import { Score } from "./Score.tsx";
import styles from "./Staves.module.css";
import { StavesTools } from "./StavesTools.tsx";
import { useNoteDrag } from "./useNoteDrag.ts";
import { useNoteSelection } from "./useNoteSelection.ts";

/** Threads as music: how strongly each is felt in its scenes, from left to right. */
export function StavesView({ scope }: ViewProps) {
  const project = useProject();
  const story = new Story(useStory());
  const [scaleId, setScaleId] = useState(SCALES[0].id);
  const [tempo, setTempo] = useState(TEMPO.start);
  const [muted, setMuted] = useState<string[]>([]);
  const [playing, play] = useState<{ music: Music; order: string } | null>(null);
  const [pointed, point] = useState<ThreadPlace | null>(null);
  const stop = useCallback(() => play(null), [play]);

  const drag = useNoteDrag(({ place, value }) =>
    project.update((s) => s.intensities.set([place], value)),
  );
  const { dragged } = drag;
  const chart = staveChart(
    dragged ? story.intensities.set([dragged.place], dragged.value) : story,
    scope,
  );
  // The line that moves along would be at the wrong scenes, once there are others.
  const order = chart.columns.map((c) => c.card.id).join();
  if (playing && playing.order !== order) play(null);
  const all = chart.staves.flatMap((s) => s.notes);
  const notes = useNoteSelection(all);
  const isMuted = (thread: string) => muted.includes(thread);
  const scale = SCALES.find((s) => s.id === scaleId) ?? SCALES[0];

  return (
    <>
      <TagFilterNote />
      <section aria-label="Staves" className={styles.view} {...clearsOnEmptySpace(notes.clear)}>
        <HelpNote>
          Experimental. Each thread is a stave; scenes run left to right, with bar lines between
          chapters. A note’s height is its intensity in that scene: drag it up or down, or press the
          Up and Down keys, to set it. Notes that aren’t set sit in the middle. Hollow = first
          scene, small = step, ringed = latest scene. The strip at the bottom adds up every thread’s
          intensity per scene. Play sweeps through the scenes and plays each note’s pitch; click a
          thread name to mute it.
        </HelpNote>
        <HelpNote>
          Click: select a note · {MOD_NAME}+click or Shift+click: add or remove a note · Return or
          double-click: open its scene · right-click (two-finger click on a trackpad) or
          press-and-hold: menu for the selection · Delete: remove the selected notes from their
          threads · Esc or click empty space: clear the selection
        </HelpNote>
        {chart.staves.length === 0 ? (
          <p className={styles.none}>No threads yet — add a thread to a scene to see it here.</p>
        ) : (
          <>
            <StavesTools
              isPlaying={playing !== null}
              onPlay={() => play({ music: staveScore(chart, { scale, tempo }), order })}
              onStop={stop}
              scaleId={scaleId}
              onScale={setScaleId}
              tempo={tempo}
              onTempo={setTempo}
              staves={chart.staves}
              isMuted={isMuted}
              onMute={(name) =>
                setMuted(isMuted(name) ? muted.filter((m) => m !== name) : [...muted, name])
              }
            />
            <Score
              chart={chart}
              notes={notes}
              drag={drag}
              isMuted={isMuted}
              pointed={all.find((n) => pointed && isSameNote(n, pointed))}
              onPoint={point}
            >
              {playing && (
                <Playhead score={playing.music} chart={chart} muted={muted} onEnd={stop} />
              )}
            </Score>
          </>
        )}
      </section>
      {notes.menu && <ContextMenu {...notes.menu} label="Note menu" />}
    </>
  );
}

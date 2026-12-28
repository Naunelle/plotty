import type { ReactNode } from "react";
import type { Stave, StaveChart, StaveNote } from "../../model/staves.ts";
import { Note } from "./Note.tsx";
import { NoteTip } from "./NoteTip.tsx";
import styles from "./Staves.module.css";
import type { NoteDrag } from "./useNoteDrag.ts";
import type { NoteSelection } from "./useNoteSelection.ts";
import { useStaveColours } from "./useStaveColours.ts";

/** The names end here, and the lines start. */
const NAMES = 124;
const LINES = 132;
const LABEL_HEIGHT = 18;

/** A line of text that ends in dots when it doesn't fit. SVG text can't do that. */
function Label({ text, ...box }: { text: string; x: number; y: number; width: number }) {
  return (
    <foreignObject {...box} height={LABEL_HEIGHT}>
      <div className={styles.label} title={text}>
        {text}
      </div>
    </foreignObject>
  );
}

interface ScoreProps {
  chart: StaveChart;
  notes: NoteSelection;
  drag: NoteDrag;
  isMuted: (thread: string) => boolean;
  /** The note whose details show. */
  pointed: StaveNote | undefined;
  onPoint: (note: StaveNote | null) => void;
  /** Drawn over the staves. */
  children: ReactNode;
}

/** The staves, with the chapters above them and the overall energy below. */
export function Score({ chart, notes, drag, isMuted, pointed, onPoint, children }: ScoreProps) {
  const coloursOf = useStaveColours();
  const { columns, staves, width, height } = chart;
  return (
    <div className={styles.scroller}>
      <div className={styles.score} style={{ width }}>
        <svg width={width} height={height} aria-label="Staves">
          <Chapters chart={chart} />
          {staves.map((stave) => (
            <g
              key={stave.name}
              data-stave={stave.name}
              data-muted={isMuted(stave.name)}
              style={coloursOf(stave)}
            >
              <StaveLines stave={stave} end={width - 10} />
              {stave.notes.map((note) => (
                <Note
                  key={note.cardId}
                  note={note}
                  stave={stave}
                  card={columns[note.column].card}
                  notes={notes}
                  drag={drag}
                  onPoint={onPoint}
                />
              ))}
            </g>
          ))}
          <Energy chart={chart} />
          {children}
          {pointed && !drag.dragged && <Arrows note={pointed} />}
        </svg>
        {pointed && <NoteTip note={pointed} chart={chart} />}
      </div>
    </div>
  );
}

function Chapters({ chart: { chapters, staves } }: { chart: StaveChart }) {
  const bottom = (staves.at(-1)?.lines.at(-1) ?? 0) + 16;
  return chapters.map(({ title, start, width }, i) => (
    <g key={start} className={styles.chapter}>
      {i > 0 && <line data-bar x1={start} y1="34" x2={start} y2={bottom} />}
      <Label text={title} x={start} y={13} width={width} />
    </g>
  ));
}

function StaveLines({ stave: { name, lines, notes }, end }: { stave: Stave; end: number }) {
  return (
    <>
      {lines.map((y) => (
        <line key={y} className={styles.line} x1={LINES} y1={y} x2={end} y2={y} />
      ))}
      <g className={styles.name}>
        <Label text={name} x={0} y={lines[2] - 9} width={NAMES} />
      </g>
      <polyline className={styles.thread} points={notes.map(({ x, y }) => `${x},${y}`).join(" ")} />
    </>
  );
}

/** How strong all threads together are in each scene, with the numbers of the scenes. */
function Energy({ chart: { columns, energy } }: { chart: StaveChart }) {
  const { top, bottom, points } = energy;
  const line = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const first = columns[0].x;
  const last = columns[columns.length - 1].x;
  return (
    <g className={styles.energy}>
      <polygon points={`${first},${bottom} ${line} ${last},${bottom}`} />
      <polyline data-energy points={line} />
      <text className={styles.name} x={NAMES} y={(top + bottom) / 2 + 4}>
        Overall energy
      </text>
      {columns.map(({ card, x }, i) => (
        <text key={card.id} className={styles.number} x={x} y={bottom + 18}>
          <title>{card.title || "Untitled"}</title>
          {i + 1}
        </text>
      ))}
    </g>
  );
}

/** Says that the note can go up and down. */
function Arrows({ note: { x, y } }: { note: StaveNote }) {
  return (
    <g className={styles.arrows} transform={`translate(${x} ${y})`}>
      <path d="M-4 -10 L0 -15 L4 -10" />
      <path d="M-4 10 L0 15 L4 10" />
    </g>
  );
}

import { SCALES, TEMPO } from "../../model/staveScore.ts";
import type { Stave } from "../../model/staves.ts";
import { Button } from "../../ui/Button.tsx";
import { Segments } from "../../ui/Segments.tsx";
import styles from "./Staves.module.css";
import { useStaveColours } from "./useStaveColours.ts";

interface StavesToolsProps {
  isPlaying: boolean;
  onPlay: () => void;
  onStop: () => void;
  scaleId: string;
  onScale: (id: string) => void;
  tempo: number;
  onTempo: (tempo: number) => void;
  staves: Stave[];
  isMuted: (thread: string) => boolean;
  onMute: (thread: string) => void;
}

/** Playing the staves, and which threads sound. */
export function StavesTools(props: StavesToolsProps) {
  const { isPlaying, onPlay, onStop, scaleId, onScale, tempo, onTempo } = props;
  const { staves, isMuted, onMute } = props;
  const coloursOf = useStaveColours();
  return (
    <div className={styles.tools}>
      <Button onClick={isPlaying ? onStop : onPlay}>{isPlaying ? "Stop" : "Play"}</Button>
      <Segments label="Scale" options={SCALES} current={scaleId} onChoose={onScale} />
      <label>
        Tempo{" "}
        <input
          type="range"
          min={TEMPO.slowest}
          max={TEMPO.fastest}
          value={tempo}
          onChange={(e) => onTempo(Number(e.target.value))}
        />{" "}
        {tempo} bpm
      </label>
      {staves.map((stave) => (
        <button
          key={stave.name}
          type="button"
          className={styles.mute}
          title="Mute / unmute"
          aria-label={`Mute ${stave.name}`}
          aria-pressed={isMuted(stave.name)}
          style={coloursOf(stave)}
          onClick={() => onMute(stave.name)}
        >
          {stave.name}
        </button>
      ))}
    </div>
  );
}

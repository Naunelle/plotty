import { useEffect, useRef, useState } from "react";
import type { Score } from "../../model/staveScore.ts";
import { xAtBeat, type StaveChart } from "../../model/staves.ts";
import { playTones, type Performance } from "./playTones.ts";
import styles from "./Staves.module.css";

const TOP = 30;

interface PlayheadProps {
  score: Score;
  chart: StaveChart;
  muted: string[];
  /** Has to stay the same function, or the music starts over. */
  onEnd: () => void;
}

/** Plays the score for as long as it is on the page, with a line at the scene that sounds. */
export function Playhead({ score, chart, muted, onEnd }: PlayheadProps) {
  const [beat, setBeat] = useState(0);
  const playing = useRef<Performance | null>(null);
  useEffect(() => {
    const performance = playTones(score.tones);
    playing.current = performance;
    const follow = () => {
      const now = performance.seconds() / score.beat;
      if (now > score.beats) {
        onEnd();
        return;
      }
      setBeat(now);
      frame = requestAnimationFrame(follow);
    };
    let frame = requestAnimationFrame(follow);
    return () => {
      cancelAnimationFrame(frame);
      performance.stop();
    };
  }, [score, onEnd]);
  // After the effect that starts the music, so that muted threads are silent from the start.
  useEffect(() => playing.current?.mute(muted), [score, muted]);
  const x = xAtBeat(beat);
  return (
    <line
      className={styles.playhead}
      data-playhead
      x1={x}
      y1={TOP}
      x2={x}
      y2={chart.energy.bottom}
    />
  );
}

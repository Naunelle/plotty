import { useEffect, useState } from "react";
import type { Score } from "../../model/staveScore.ts";
import { xAtBeat, type StaveChart } from "../../model/staves.ts";
import { playTones } from "./playTones.ts";
import styles from "./Staves.module.css";

const TOP = 30;

interface PlayheadProps {
  score: Score;
  chart: StaveChart;
  /** Has to stay the same function, or the music starts over. */
  onEnd: () => void;
}

/** Plays the score for as long as it is on the page, with a line at the scene that sounds. */
export function Playhead({ score, chart, onEnd }: PlayheadProps) {
  const [beat, setBeat] = useState(0);
  useEffect(() => {
    const performance = playTones(score.tones);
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

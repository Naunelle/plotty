import { useEffect, useState } from "react";
import { Button } from "../../ui/Button.tsx";
import styles from "./Ideas.module.css";

const BURST_SECONDS = 5 * 60;

const clock = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** Five minutes to write down ideas without stopping. */
export function Burst({ onClose }: { onClose: () => void }) {
  const [start] = useState(() => Date.now());
  const [now, setNow] = useState(start);
  const passed = Math.min(BURST_SECONDS, Math.floor((now - start) / 1000));
  const isOver = passed === BURST_SECONDS;

  useEffect(() => {
    if (isOver) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [isOver]);

  return (
    <div className={styles.burst}>
      <progress aria-label="Time passed" max={BURST_SECONDS} value={passed} data-over={isOver} />
      <span>
        {isOver ? "Time’s up" : `${clock(passed)} elapsed, ${clock(BURST_SECONDS - passed)} left`}
      </span>
      <Button onClick={onClose}>{isOver ? "Close" : "Stop"}</Button>
    </div>
  );
}

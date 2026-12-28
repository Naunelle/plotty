import { useEffect, useState } from "react";

const ARMED_MS = 3000;

/** Acts only on a second click, soon after the first. */
export function useSecondClick(act: () => void) {
  const [isArmed, setArmed] = useState(false);
  useEffect(() => {
    if (!isArmed) return;
    const timer = setTimeout(() => setArmed(false), ARMED_MS);
    return () => clearTimeout(timer);
  }, [isArmed]);
  const click = () => {
    if (isArmed) act();
    setArmed(!isArmed);
  };
  return { isArmed, click };
}

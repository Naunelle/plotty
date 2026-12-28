import { useEffect, useState } from "react";
import type { Size } from "./windowBox.ts";

export const screenSize = (): Size => ({ w: window.innerWidth, h: window.innerHeight });

export function useScreenSize(): Size {
  const [size, setSize] = useState(screenSize);
  useEffect(() => {
    const update = () => setSize(screenSize());
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return size;
}

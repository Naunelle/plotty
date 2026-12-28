import { useCallback, useState } from "react";

/** Which floating window lies on top of which. */
export function useLayers() {
  const [order, setOrder] = useState<string[]>([]);
  const raise = useCallback(
    (id: string) =>
      setOrder((now) => (now.at(-1) === id ? now : [...now.filter((x) => x !== id), id])),
    [],
  );
  return { raise, of: (id: string) => order.indexOf(id) };
}

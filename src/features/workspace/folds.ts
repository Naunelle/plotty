/** The ids that are folded. Anything new starts unfolded. */
export function foldsOf([folded, setFolded]: readonly [string[], (ids: string[]) => void]) {
  const others = (id: string) => folded.filter((x) => x !== id);
  return {
    has: (id: string) => folded.includes(id),
    toggle: (id: string) => setFolded(folded.includes(id) ? others(id) : [...folded, id]),
    open: (id: string) => setFolded(others(id)),
    set: setFolded,
  };
}

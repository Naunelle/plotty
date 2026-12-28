import { useEffect, useState } from "react";
import { isTyping } from "../../ui/isTyping.ts";

/** The Stamps window, and the stamp that a click on a scene places. */
export function useStamps() {
  const [isOpen, setOpen] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const [label, setLabel] = useState("");

  useEffect(() => {
    if (!picked) return;
    const putDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !isTyping(e.target)) setPicked(null);
    };
    document.addEventListener("keydown", putDown);
    return () => document.removeEventListener("keydown", putDown);
  }, [picked]);

  return {
    isOpen,
    picked,
    label,
    setLabel,
    pick: (kind: string) => setPicked(picked === kind ? null : kind),
    toggle: () => {
      setPicked(null);
      setOpen(!isOpen);
    },
  };
}

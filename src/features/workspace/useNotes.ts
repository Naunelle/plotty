import { useState } from "react";
import { noteFilter } from "../../model/sceneNotes.ts";
import { useSetting } from "../../state/useSetting.ts";
import { notesFilterSetting, notesOpenSetting } from "../../storage/settings.ts";

/** The notes column beside a scene's text, and the note that is selected in it. */
export function useNotes() {
  const [isOpen, setOpen] = useSetting(notesOpenSetting);
  const [filterId, setFilterId] = useSetting(notesFilterSetting);
  const [selected, select] = useState<string | null>(null);
  return {
    isOpen,
    toggle: () => setOpen(!isOpen),
    open: () => setOpen(true),
    filter: noteFilter(filterId),
    setFilter: setFilterId,
    selected,
    select,
    /** Selects a note where it can be seen. */
    show: (id: string) => {
      select(id);
      setOpen(true);
    },
  };
}

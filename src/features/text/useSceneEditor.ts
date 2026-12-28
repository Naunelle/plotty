import type { Editor } from "@tiptap/react";
import { usePage, type TypingRule } from "../../editor/usePage.ts";
import type { Card } from "../../model/types.ts";
import { useSceneChange } from "../scene-fields/useSceneChange.ts";
import { usePassageLooks } from "./usePassageLooks.ts";

/** The editor for one scene. The component that uses it needs the scene's id as its key. */
export function useSceneEditor(card: Card, label: string, onType: TypingRule): Editor {
  const change = useSceneChange(card.id);
  return usePage({
    label,
    value: card.draft ?? "",
    onChange: (html) => change((scene) => scene.draft.write(html)),
    onType,
    passages: usePassageLooks(card),
  });
}

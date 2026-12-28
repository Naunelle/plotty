import { HelpNote } from "../../ui/HelpNote.tsx";
import { MOD_NAME } from "../../ui/keys.ts";

export function ClickGuide() {
  return (
    <HelpNote>
      <b>Clicks and keys</b>
      <br />
      Click: select · {MOD_NAME}+click: add or remove a scene · Shift+click: select a range
      <br />
      Return: open the editor · right-click (two-finger click on a trackpad) or press-and-hold: menu
      for the selection
      <br />
      {MOD_NAME}+Left / {MOD_NAME}+Right: move the selection earlier or later in the story
      <br />
      U: unplace the selection (back to Unplaced)
      <br />
      Delete: remove the selection · Esc or click empty space: clear it
    </HelpNote>
  );
}

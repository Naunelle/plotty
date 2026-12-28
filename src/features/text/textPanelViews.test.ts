import { expect, test } from "vite-plus/test";
import { VIEWS } from "../../storage/preferences.ts";
import { takesTextPanel } from "./textPanelViews.ts";

test("every view but Text and Ideas can have a scene's text beside it", () => {
  expect(VIEWS.filter((view) => !takesTextPanel(view)).sort()).toEqual(["Ideas", "Text"]);
});

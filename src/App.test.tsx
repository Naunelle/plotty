// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vite-plus/test";
import App from "./App.tsx";
import { Project } from "./state/project.ts";
import { VIEWS } from "./storage/preferences.ts";
import { fullStory } from "./testing/stories.ts";

test("shows a tab for every view, and the open story", () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  // jsdom has no layout, so it has no ResizeObserver either.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      disconnect() {}
    },
  );
  const page = document.createElement("div");
  const root = createRoot(page);
  act(() => root.render(<App project={new Project(fullStory)} />));
  const buttons = [...page.querySelectorAll("button")].map((b) => b.textContent);
  expect(buttons).toEqual(expect.arrayContaining([...VIEWS, "Arrival"]));
  expect(page.querySelector<HTMLInputElement>('[aria-label="Plot title"]')?.value).toBe(
    "Zoë’s Reise 🌊",
  );
  act(() => root.unmount());
  vi.unstubAllGlobals();
});

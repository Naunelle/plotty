import { expect, test } from "vite-plus/test";
import { moveDock, sideFor, toggleLock } from "./dockSides.ts";

const start = { shared: "right", locked: {} } as const;

test("views share a side until one is locked", () => {
  const moved = moveDock(start, "Scenes");
  expect(sideFor(moved, "Book")).toBe("bottom");
  const locked = toggleLock(moved, "Scenes");
  const elsewhere = moveDock(locked, "Book");
  expect(sideFor(elsewhere, "Scenes")).toBe("bottom");
  expect(sideFor(elsewhere, "Threads")).toBe("right");
});

test("a locked view moves alone, and follows the others again once unlocked", () => {
  const moved = moveDock(toggleLock(start, "Scenes"), "Scenes");
  expect(moved).toEqual({ shared: "right", locked: { Scenes: "bottom" } });
  expect(toggleLock(moved, "Scenes")).toEqual(start);
});

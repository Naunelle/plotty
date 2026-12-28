import { afterEach, beforeEach, expect, test, vi } from "vite-plus/test";
import { History } from "./history.ts";

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const start = (limit = 100) => new History("a", { limit, groupMs: 700 });
const later = () => vi.advanceTimersByTime(1000);

test("undo and redo step through separate changes", () => {
  const history = start();
  expect([history.canUndo, history.canRedo]).toEqual([false, false]);
  history.record("b");
  later();
  history.record("c");
  history.undo();
  expect(history.current).toBe("b");
  history.undo();
  expect(history.current).toBe("a");
  history.undo();
  expect(history.current).toBe("a");
  history.redo();
  expect([history.current, history.canUndo, history.canRedo]).toEqual(["b", true, true]);
});

test("quick changes are undone together", () => {
  const history = start();
  history.record("ab");
  vi.advanceTimersByTime(700);
  history.record("abc");
  history.undo();
  expect(history.current).toBe("a");
});

test("a change straight after an undo is a step of its own, and ends redo", () => {
  const history = start();
  history.record("b");
  later();
  history.record("c");
  history.undo();
  history.record("d");
  expect(history.canRedo).toBe(false);
  history.undo();
  expect(history.current).toBe("b");
});

test("only so many steps are kept", () => {
  const history = start(2);
  for (const value of ["b", "c", "d"]) {
    history.record(value);
    later();
  }
  for (let i = 0; i < 5; i++) history.undo();
  expect(history.current).toBe("b");
});

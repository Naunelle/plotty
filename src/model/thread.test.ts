import { expect, test } from "vite-plus/test";
import { Thread, roleName } from "./thread.ts";

const link = (id: string, role: string) => ({ id, cardId: `c${id}`, title: id, role });
const thread = (...links: ReturnType<typeof link>[]) =>
  new Thread({
    name: "Tide",
    notes: "",
    colour: "#111111",
    ownColour: null,
    lane: 0,
    isResolved: false,
    links,
  });
const labels = (t: Thread) => t.stops.list().map(({ id, label }) => `${id}: ${label}`);

test("the stops go from Start by numbered steps to End, whatever the story order", () => {
  const tide = thread(
    link("a", "step"),
    link("b", "payoff"),
    link("c", "setup"),
    link("d", "step"),
  );
  expect(labels(tide)).toEqual(["c: Start", "a: Step 1", "d: Step 2", "b: End"]);
  expect(tide.stops.list()[0]).toEqual({ ...link("c", "setup"), label: "Start" });
});

test("a role that isn't known gets dots, and doesn't count as a step", () => {
  expect(labels(thread(link("a", "other"), link("b", "step")))).toEqual(["a: …", "b: Step 1"]);
  expect(roleName()).toBe("…");
});

test("a thread without scenes has no stops", () => {
  expect(thread().stops.list()).toEqual([]);
});

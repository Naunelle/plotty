import { expect, test } from "vite-plus/test";
import { card } from "../../testing/stories.ts";
import { Scene } from "../scene.ts";

const note = (id: string, thread: string) => ({ id, text: "", thread, quote: "" });
const scene = new Scene(card({ critique: [note("1", "Tide"), note("2", "Sea")] }));

test("mention says whether a note belongs to a thread", () => {
  expect(scene.passageNotes.mention("Tide")).toBe(true);
  expect(scene.passageNotes.mention("?")).toBe(false);
  expect(new Scene(card()).passageNotes.mention("Tide")).toBe(false);
});

test("moveThread moves notes to another thread", () => {
  expect(scene.passageNotes.moveThread("Tide", "").data.critique).toEqual([
    note("1", ""),
    note("2", "Sea"),
  ]);
  expect(scene.passageNotes.moveThread("?", "x")).toBe(scene);
  const plain = new Scene(card());
  expect(plain.passageNotes.moveThread("Tide", "x")).toBe(plain);
});

test("a note is found, added, changed and removed by its id", () => {
  expect(scene.passageNotes.find("2")).toEqual(note("2", "Sea"));
  expect(scene.passageNotes.find("?")).toBeUndefined();
  expect(new Scene(card()).passageNotes.add(note("1", "")).data.critique).toEqual([note("1", "")]);
  const changed = scene.passageNotes.change("1", { text: "Why?" });
  expect(changed.data.critique).toEqual([{ ...note("1", "Tide"), text: "Why?" }, note("2", "Sea")]);
  expect(scene.passageNotes.remove("1").data.critique).toEqual([note("2", "Sea")]);
});

test("changing or removing a note that isn't there changes nothing", () => {
  const plain = new Scene(card());
  for (const s of [scene, plain]) {
    expect(s.passageNotes.change("?", { text: "x" })).toBe(s);
    expect(s.passageNotes.remove("?")).toBe(s);
  }
});

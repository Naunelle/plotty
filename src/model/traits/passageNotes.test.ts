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

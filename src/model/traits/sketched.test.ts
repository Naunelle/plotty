import { expect, test } from "vite-plus/test";
import { Entity } from "../entity.ts";
import type { InkStroke } from "../types.ts";
import { Sketched } from "./sketched.ts";

class Slate extends Entity<{ ink: string; text: string }> {
  readonly sketch = new Sketched<Slate>(this, { limit: 20 });
}

const dot = (x: number): InkStroke => ({ k: "p", c: 0, w: 3, p: [[x, 1]] });
const empty = new Slate({ ink: "", text: "Fog" });

test("draw adds strokes on top of each other", () => {
  const drawn = empty.sketch.draw(dot(1)).sketch.draw(dot(2));
  expect(drawn.data).toEqual({ ink: "p0:u:1.1/p0:u:2.1", text: "Fog" });
  expect(drawn.sketch.strokes()).toEqual([dot(1), dot(2)]);
});

test("a stroke that doesn't fit is left out, and nothing is lost", () => {
  const nearlyFull = empty.sketch.draw(dot(1)).sketch.draw(dot(2));
  expect(nearlyFull.sketch.fits(dot(3))).toBe(false);
  expect(nearlyFull.sketch.draw(dot(3))).toBe(nearlyFull);
});

test("overlay adds other drawings, or none of them if they don't fit", () => {
  const drawn = empty.sketch.draw(dot(1));
  expect(drawn.sketch.overlay(["", "p1:u:2.2"]).data.ink).toBe("p0:u:1.1/p1:u:2.2");
  expect(empty.sketch.overlay(["p1:u:2.2"]).data.ink).toBe("p1:u:2.2");
  expect(drawn.sketch.overlay(["p1:u:2.2", "p1:u:3.3"])).toBe(drawn);
});

test("takeBack takes away the last stroke only, and clear all of them", () => {
  const drawn = empty.sketch.draw(dot(1)).sketch.draw(dot(2));
  expect(drawn.sketch.takeBack().data.ink).toBe("p0:u:1.1");
  expect(empty.sketch.takeBack()).toBe(empty);
  expect(drawn.sketch.clear().data).toEqual({ ink: "", text: "Fog" });
});

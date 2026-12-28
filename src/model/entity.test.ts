import { expect, test } from "vite-plus/test";
import { Entity, Trait } from "./entity.ts";

interface BoxData {
  size: number;
  label: string;
}

class Growing<Self> extends Trait<{ size: number }, Self> {
  by(amount: number): Self {
    return amount ? this.host.with({ size: this.data.size + amount }) : this.unchanged();
  }
}

class Box extends Entity<BoxData> {
  readonly growing = new Growing<Box>(this);
}

const box = new Box({ size: 1, label: "a" });

test("with makes a new entity of the same class and leaves the old one alone", () => {
  const next = box.with({ size: 2 });
  expect(next).toBeInstanceOf(Box);
  expect(next.data).toEqual({ size: 2, label: "a" });
  expect(box.data).toEqual({ size: 1, label: "a" });
});

test("with gives back the same entity when nothing differs", () => {
  expect(box.with({})).toBe(box);
  expect(box.with({ size: 1 })).toBe(box);
});

test("a trait changes the entity it belongs to, and changes can be chained", () => {
  expect(box.growing.by(2).growing.by(3).data.size).toBe(6);
  expect(box.growing.by(0)).toBe(box);
});

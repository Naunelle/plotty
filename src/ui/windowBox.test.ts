import { expect, test } from "vite-plus/test";
import { broughtBack, cornerInside, resizedBox, shownBox } from "./windowBox.ts";

const screen = { w: 1000, h: 700 };
const limits = { w: { min: 320, max: 1000 }, h: { min: 160, max: 1000 } };
const box = { x: 24, y: 240, w: 560, h: 400 };

test("a window that fits is shown as it is", () => {
  expect(shownBox(box, screen)).toEqual(box);
});

test("a window is shown no larger than the screen, and with a part in reach", () => {
  expect(shownBox({ ...box, w: 2000, h: 2000 }, screen)).toMatchObject({ w: 984, h: 452 });
  expect(shownBox({ ...box, x: 5000, y: 5000 }, screen)).toMatchObject({ x: 920, y: 660, h: 120 });
  expect(shownBox({ ...box, x: -5000, y: -50 }, screen)).toMatchObject({ x: -480, y: 0 });
});

test("resizing stays within limits", () => {
  expect(resizedBox(box, { w: 10, h: -20 }, screen, limits)).toEqual({ ...box, w: 570, h: 380 });
  expect(resizedBox(box, { w: -900, h: -900 }, screen, limits)).toMatchObject({ w: 320, h: 160 });
  expect(resizedBox(box, { w: 900, h: 900 }, screen, limits)).toMatchObject({ w: 1000, h: 452 });
});

test("bringing back moves only a window that is partly off the screen", () => {
  expect(broughtBack(box, screen)).toBe(box);
  expect(broughtBack({ ...box, x: -300 }, screen)).toEqual({ ...box, x: 8 });
  expect(broughtBack({ ...box, x: 900, y: 650 }, screen)).toEqual({ ...box, x: 432, y: 292 });
});

test("a small window stays on the screen, even one that is larger than it", () => {
  const size = { w: 300, h: 200 };
  expect(cornerInside({ left: 900, top: -5 }, size, screen)).toEqual({ left: 700, top: 0 });
  expect(cornerInside({ left: 50, top: 50 }, size, { w: 200, h: 100 })).toEqual({
    left: 0,
    top: 0,
  });
});

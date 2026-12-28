// @vitest-environment jsdom
import { expect, test, vi } from "vite-plus/test";
import { scrollAcross, scrollDown } from "./useSceneDrag.ts";

/** A box from 100 to 500 both ways, which has scrolled 200 both ways. */
function box() {
  const element = document.createElement("div");
  vi.spyOn(element, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 100, 400, 400));
  element.scrollLeft = 200;
  element.scrollTop = 200;
  return element;
}

test.each([
  [155, 184],
  [156, 200],
  [444, 200],
  [445, 216],
])("a row with something dragged at %i scrolls sideways from 200 to %i", (clientX, left) => {
  const currentTarget = box();
  scrollAcross({ clientX, currentTarget });
  expect(currentTarget.scrollLeft).toBe(left);
});

test.each([
  [147, 186],
  [148, 200],
  [452, 200],
  [453, 214],
])("a list with something dragged at %i scrolls down or up from 200 to %i", (clientY, top) => {
  const currentTarget = box();
  scrollDown({ clientY, currentTarget });
  expect(currentTarget.scrollTop).toBe(top);
});

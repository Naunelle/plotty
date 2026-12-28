import { expect, test } from "vite-plus/test";
import theme from "./theme.css?raw";
import { LOOKS } from "./looks.ts";

/** The declarations of each block, by its selector. */
const blocks = Object.fromEntries(
  [...theme.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^}]*)\}/g)].map(
    ([, selector, body]) => [
      selector.trim(),
      Object.fromEntries(
        [...body.matchAll(/([\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [name, value]),
      ),
    ],
  ),
);

const COLOUR = String.raw`(#[0-9a-f]{3,8}|rgba?\([^)]*\)|transparent|auto|var\(--[\w-]+\))`;
const SHADOW = String.raw`(inset )?(-?\d+(px)? ){2,4}${COLOUR}`;
const EFFECT = new RegExp(`^(none|${COLOUR}|[01](\\.\\d+)?|${SHADOW}(, ${SHADOW})*)$`, "i");

test("there is one block for each look, and they set the same things", () => {
  const [paper, ...others] = Object.values(blocks);
  expect(Object.keys(blocks)).toHaveLength(LOOKS.length);
  for (const other of others) expect(Object.keys(other).sort()).toEqual(Object.keys(paper).sort());
});

test("a look sets only colours, shadows and opacity", () => {
  for (const { "color-scheme": scheme, ...values } of Object.values(blocks)) {
    expect(["light", "dark"]).toContain(scheme);
    const others = Object.entries(values).filter(([, value]) => !EFFECT.test(value));
    expect(others).toEqual([]);
  }
});

test("no other stylesheet asks which look is on", () => {
  const sheets = import.meta.glob<string>(["../**/*.css", "!./theme.css"], {
    query: "?raw",
    import: "default",
    eager: true,
  });
  expect(Object.values(sheets).filter(Boolean).length).toBeGreaterThan(5);
  expect(Object.keys(sheets).filter((name) => sheets[name].includes("data-look"))).toEqual([]);
});

import { expect, test } from "vite-plus/test";
import { Idea, blankIdea, INK_LIMIT, summaryFrom, titleFrom } from "./idea.ts";

test("a blank idea is an Event on the board, with an id of its own", () => {
  const { id, ...rest } = blankIdea({ text: "Fog", x: 5 });
  expect(id).not.toBe("");
  expect(rest).toEqual({
    type: "Event",
    x: 5,
    y: 0,
    status: "board",
    text: "Fog",
    note: "",
    ink: "",
    colour: "",
    extra: [],
  });
});

test("a sketch may take 100 KB", () => {
  const idea = new Idea(blankIdea({ ink: "x".repeat(INK_LIMIT - 2) }));
  expect(idea.sketch.overlay(["y"]).data.ink).toHaveLength(102_400);
  expect(idea.sketch.overlay(["yy"])).toBe(idea);
});

test("a scene is named after the first line, up to 80 characters", () => {
  expect(titleFrom("Fog\nat night")).toBe("Fog");
  expect(titleFrom("x".repeat(81))).toBe("x".repeat(80));
  expect(titleFrom("")).toBe("New idea");
});

test("the summary has all the words when the title can't", () => {
  expect(summaryFrom("Fog")).toBe("");
  expect(summaryFrom("Fog\nat night")).toBe("Fog\nat night");
  expect(summaryFrom("x".repeat(80))).toBe("");
  expect(summaryFrom("x".repeat(81))).toBe("x".repeat(81));
});

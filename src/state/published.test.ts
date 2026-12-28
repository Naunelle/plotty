import { expect, test, vi } from "vite-plus/test";
import { Published } from "./published.ts";

test("get gives the same value until something is published", () => {
  let count = 0;
  const published = new Published(() => ({ count }));
  const first = published.get();
  count = 1;
  expect(published.get()).toBe(first);
  published.publish();
  expect(published.get()).toEqual({ count: 1 });
});

test("listeners hear about it until they stop listening", () => {
  const published = new Published(() => 0);
  const listener = vi.fn();
  const stop = published.subscribe(listener);
  published.publish();
  stop();
  published.publish();
  expect(listener).toHaveBeenCalledTimes(1);
});

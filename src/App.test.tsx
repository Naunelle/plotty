import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vite-plus/test";
import App from "./App.tsx";

test("shows the Story Shape heading", () => {
  expect(renderToStaticMarkup(<App />)).toContain("<h1>Story Shape</h1>");
});

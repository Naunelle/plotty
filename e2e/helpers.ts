import { readFile } from "node:fs/promises";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { Locator, Page } from "@playwright/test";

/** The original app, for comparing with. */
export const PROTOTYPE = pathToFileURL(
  fileURLToPath(new URL("../prototype/story-shape.html", import.meta.url)),
).href;

/** Clicks Export and gives back the file that the browser saves. */
export async function exported(page: Page): Promise<{ name: string; md: string }> {
  const [download] = await Promise.all([
    page.waitForEvent("download"),
    page.getByRole("button", { name: /^Export/ }).click(),
  ]);
  return { name: download.suggestedFilename(), md: await readFile(await download.path(), "utf8") };
}

export async function importStory(page: Page, name: string, md: string): Promise<void> {
  await page
    .locator('input[type="file"]')
    .first()
    .setInputFiles({ name, mimeType: "text/markdown", buffer: Buffer.from(md) });
}

/** New files say which format they use. The prototype's don't, and that is the only difference. */
export const withoutVersion = (md: string): string => md.replace("## FormatVersion\n- 2\n\n", "");

/** Ids are random, so this numbers them in the order they appear. */
export function withoutIds(md: string): string {
  const ids = new Map<string, string>();
  const idLines = /^(?:- id: (\S+)|- (\S+) \| .*)$/gm;
  for (const [, scene, other] of md.matchAll(idLines)) {
    const id = scene ?? other;
    if (/^[a-z0-9]{6,}$/.test(id) && !ids.has(id)) ids.set(id, `id${ids.size}`);
  }
  return [...ids].reduce((text, [id, short]) => text.replaceAll(id, short), md);
}

export const chapterTab = (page: Page, title: string): Locator =>
  page.getByRole("button", { name: title, exact: true });

/** The selection reaches the editor just after the key, as it would for a person. */
export async function keys(page: Page, ...all: string[]): Promise<void> {
  for (const key of all) {
    await page.keyboard.press(key);
    await page.waitForTimeout(25);
  }
}

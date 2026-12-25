import type { Page } from "@playwright/test";
import { existsSync, readFileSync } from "node:fs";

export const hasAlbum =
  existsSync(".private/start.html") && existsSync(".env.local");
export async function openAlbum(page: Page) {
  // The key stays in the test process and the loopback HTTP-only session.
  const key = readFileSync(".env.local", "utf8").match(
    /^LOCAL_PREVIEW_KEY=["']?([^\s"']+)/m,
  )?.[1];
  if (!key) throw Error("Missing local preview configuration");
  const res = await page.request.post("http://127.0.0.1:3219/unlock", {
    form: { key },
    maxRedirects: 0,
  });
  if (res.status() !== 303) throw Error("Unable to start private test session");
  await page.goto("/");
  await page.locator(".left img").waitFor();
}

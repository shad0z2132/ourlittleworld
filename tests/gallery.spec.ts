import { test, expect } from "@playwright/test";
import { hasAlbum, openAlbum } from "./album";
test("private photo album", async ({ page }) => {
  test.skip(!hasAlbum);
  await openAlbum(page);
  await page.locator(".left").click();
  await expect(page.locator("dialog small")).toHaveText("1 / 49");
  const paths = new Set();
  for (let i = 0; i < 49; i++) {
    const img = page.locator(".swipePhoto img");
    await img.evaluate((el: HTMLImageElement) => el.decode());
    paths.add(await img.getAttribute("src"));
    await page.getByLabel("Fotografia următoare").click();
  }
  expect(paths.size).toBe(49);
});
test("album and slideshow", async ({ page }) => {
  test.skip(!hasAlbum);
  await page.setViewportSize({ width: 390, height: 667 });
  await openAlbum(page);
  await page.locator(".corner button").click();
  await expect(page.locator(".mosaic button")).toHaveCount(49);
  const firstTile = page.locator(".mosaic button").first();
  const tileBox = await firstTile.boundingBox();
  const numberBox = await firstTile.locator("span").boundingBox();
  expect(numberBox!.y + numberBox!.height).toBeLessThanOrEqual(tileBox!.y + tileBox!.height + 1);
  await page.locator(".mosaic button").nth(6).click();
  await page.getByLabel("Redă fotografiile").click();
  await expect(page.locator("dialog small")).toHaveText("8 / 49", {
    timeout: 7500,
  });
  await page.getByLabel("Pauză foto").click();
  const next = page.getByLabel("Fotografia următoare");
  await expect(next).toBeInViewport({ ratio: 1 });
  const start = await next.boundingBox();
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("dialog small")).toHaveText("5 / 49");
  const end = await next.boundingBox();
  expect(Math.abs(end!.y - start!.y)).toBeLessThan(1);
  await page.getByRole("button", { name: "Toate fotografiile" }).click();
  await expect(page.locator(".mosaic button").nth(4)).toBeFocused();
});

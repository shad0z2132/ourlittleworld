import { test, expect } from "@playwright/test";
test("constellation, day and night", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.locator(".joinLink").click();
  for (let n = 0; n < 8; n++) await page.locator(".nextStar").click();
  await expect(page.getByText("Constelația noastră")).toBeVisible();
  await page.locator(".close").click();
  await page.getByLabel("Mod de zi").click();
  await expect(page.locator(".leafpaper")).toBeVisible();
  await page.reload();
  await page.getByLabel("Mod de noapte").click();
  await expect(page.locator(".sky")).toBeVisible();
});

test("swipe chapter and garden", async ({ page }) => {
  await page.goto("/");
  await page.locator(".invite").click();
  await page.locator(".chapter").waitFor();
  const surface = page.locator(".chapter h2");
  for (let j = 0; j < 2; j++) {
    await surface.dispatchEvent("touchstart", {
      touches: [{ identifier: 1, clientX: 300, clientY: 240 }],
    });
    await surface.dispatchEvent("touchend", {
      touches: [],
      changedTouches: [{ identifier: 1, clientX: 60, clientY: 240 }],
    });
  }
  await expect(page.locator("h2")).toContainText("Cum a început");
});

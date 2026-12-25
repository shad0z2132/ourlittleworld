import { test, expect } from "@playwright/test";
import { hasAlbum, openAlbum } from "./album";
test("private files require session", async ({ request }) => {
  expect((await request.get("/local/23.jpg")).status()).toBe(404);
  expect((await request.get("/.private/23.jpg")).status()).toBe(404);
  expect((await request.get("/media/test/test")).status()).toBe(404);
});
for (const [width, height] of [
  [375, 812],
  [390, 844],
  [430, 932],
  [768, 1024],
  [1440, 900],
]) {
  test("reader " + width, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(String(e)));
    await page.setViewportSize({ width, height });
    const check = async (name: string) => {
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(710);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBeLessThanOrEqual(width);
      if (process.env.LAYOUT_QA)
        await page.screenshot({
          style:
            "img { filter: brightness(0) invert(.7) sepia(.35) !important }",
          path: "tmp/masked-" + name + width + ".png",
          fullPage: true,
        });
    };
    await page.goto("/");
    await check("demo");
    if (hasAlbum) {
      await openAlbum(page);
    }
    await check("cover");
    if (await page.locator(".left img").count()) {
      await page.locator(".left").click();
      await page.getByLabel("Fotografia următoare").click();
      await expect(page.locator(".swipePhoto img")).toHaveJSProperty(
        "complete",
        true,
      );
      await page.locator(".close").click();
    }
    await page.locator(".invite").click();
    await page.locator(".chapter").waitFor();
    for (const i of [0, 1, 2, 3, 4, 5, 6, 8, 9]) {
      if (i) {
        await page.getByLabel("Cuprins").click();
        await page
          .locator("dialog .line")
          .filter({ hasText: /^[IVX]+ ·/ })
          .nth(i > 7 ? i - 1 : i)
          .click();
      }
      await check("page" + i + "-");
      if (i === 2) {
        await expect(page.getByText("Din 4 iulie 2021")).toBeVisible();
        await expect(page.locator(".counter strong").first()).not.toHaveText(
          "—",
        );
      }
      if (i === 3) {
        await page.locator(".cats button").first().click();
        await page.locator(".close").click();
      }
      if (i === 4) {
        await page.locator(".lights").click();
        await page.getByText("Păstrează la favorite").click();
        await page.locator(".close").click();
      }
      if (i === 5) {
        await page.locator(".letters button").last().click();
        await page.locator(".close").click();
      }
      if (i === 8) {
        await page.locator(".map button").first().click();
        await page.getByText("Salvează", { exact: true }).click();
        await page.locator(".trip button").first().click();
      }
    }
    await page.goto("/admin");
    await check("admin");
    await page.locator("summary").first().click();
    await page.locator("input[type=datetime-local]").fill("2020-03-04T14:30");
    await page.getByText("Salvează", { exact: true }).click();
    await expect(page.getByRole("status")).toContainText("Salvat.");
    expect(errors).toEqual([]);
  });
}
test("opening, skip, resume and secret", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator(".shoot").click();
  await page.locator("dialog textarea").fill("Test");
  await page.locator("dialog .close").click();
  await page.locator(".invite").click();
  await page.getByText("Sari peste animație").click();
  await page.getByLabel("Cuprins").click();
  await page.locator("dialog .line").nth(2).click();
  await page.reload();
  await page.locator(".resume").click();
  await expect(page.locator("h2")).toContainText("Cum a început");
});

test("the cover finishes opening if motion is reduced mid-animation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator(".invite").click();
  await expect(page.locator(".cover")).toHaveClass(/opening/);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(page.locator("main.reader")).toBeVisible();
});

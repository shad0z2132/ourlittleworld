import { test, expect } from "@playwright/test";
import { hasAlbum, openAlbum } from "./album";
import defaults from "../lib/defaults.json";

test.use({ hasTouch: true, isMobile: true });
for (const [width, height] of [
  [320, 568],
  [360, 640],
  [390, 844],
  [430, 932],
  [844, 390],
]) {
  test("touch reading " + width, async ({ page }) => {
    await page.setViewportSize({ width, height });
    if (hasAlbum) await openAlbum(page);
    else await page.goto("/");
    await page.evaluate(() => document.fonts.ready);
    const cta = page.locator(".hint button").first();
    await expect(cta).toBeInViewport({ ratio: 1 });
    if (hasAlbum) {
      const point = await page.evaluate(() => {
        for (let y = 72; y < innerHeight - 12; y += 18)
          for (let x = 14; x < innerWidth - 14; x += 24)
            if (document.elementFromPoint(x, y)?.closest(".snapshot"))
              return { x, y };
      });
      expect(point).toBeTruthy();
      await page.touchscreen.tap(point!.x, point!.y);
      await expect(page.locator(".swipePhoto img")).toBeVisible();
      await page.locator(".close").tap();
    }
    await cta.tap();
    await expect(page.locator("main .chapter:not([inert])")).toBeVisible();
    const next = page.locator(".foot .primary");
    if (height >= 568) await expect(next).toBeInViewport({ ratio: 0.97 });
    await next.tap();
    await expect(page.locator("main .chapter:not([inert]) .caption")).toHaveText("Paula");
    await next.tap();
    await expect(page.locator(".trail button")).toHaveCount(6);
    await page.locator(".foot button").first().tap();
    await expect(page.locator("main .chapter:not([inert]) .caption")).toHaveText("Paula");
    await page.getByLabel("Cuprins").tap();
    await page.locator(".line").filter({ hasText: /^VI ·/ }).tap();
    let labels: string[] = [];
    for (let i = 0; i < 3; i++) {
      labels = labels.concat(
        await page.locator(".letters button").allTextContents(),
      );
      await next.tap();
    }
    expect(labels).toHaveLength(15);
    labels.forEach((v, i) => expect(v).toContain(defaults.letterTitles[i]));
    const paragraphs: string[] = [];
    while (await page.locator(".scene6").count()) {
      paragraphs.push(
        ...(await page.locator(".recto .text-left").allTextContents()),
      );
      await next.tap();
    }
    expect(paragraphs.join("\n\n")).toBe(defaults.text.scrisoare);
    await next.tap();
    await expect(page.locator(".heartTree")).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
  });
}

test("light the five heart ornaments and revisit the tree", async ({
  page,
}) => {
  test.skip(!hasAlbum);
  await page.setViewportSize({ width: 375, height: 667 });
  await openAlbum(page);
  await page.getByLabel("Bradul nostru").tap();
  const seen = new Set();
  for (const button of await page.locator(".heartTree button").all()) {
    await button.tap();
    await expect(button).toHaveAttribute("aria-pressed", "true");
    seen.add(await page.locator(".treeWish img").getAttribute("src"));
  }
  expect(seen.size).toBe(5);
  await expect(page.locator(".heartTree")).toHaveClass(/complete/);
  await page.locator(".treeWish button").tap();
  await expect(page.locator(".swipePhoto img")).toBeVisible();
  await page.locator(".close").last().tap();
  await page.locator(".close").tap();
  await page.getByLabel("Bradul nostru").tap();
  await expect(page.locator(".heartTree")).toHaveClass(/complete/);
});

test("swipe with touch and resume a specific letter page", async ({
  page,
  context,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator(".hint button").first().tap();
  await page.getByText("Sari peste animație").tap();
  const cdp = await context.newCDPSession(page);
  async function gesture(x: number, y: number, dx: number, dy: number) {
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchStart",
      touchPoints: [{ x, y }],
    });
    for (let i = 1; i <= 8; i++) {
      await page.waitForTimeout(27);
      await cdp.send("Input.dispatchTouchEvent", {
        type: "touchMove",
        touchPoints: [{ x: x + (dx * i) / 8, y: y + (dy * i) / 8 }],
      });
    }
    await cdp.send("Input.dispatchTouchEvent", {
      type: "touchEnd",
      touchPoints: [],
    });
  }
  await expect(page.locator("main .chapter:not([inert]) .caption")).toHaveText("Gabriel");
  const settled = page
    .locator(".readingArea")
    .evaluate(
      (el) =>
        new Promise<void>((resolve) =>
          el.addEventListener("scrollend", () => resolve(), { once: true }),
        ),
    );
  await gesture(178, 426, 0, -160);
  await settled;
  await expect
    .poll(() => page.locator(".readingArea").evaluate((el) => el.scrollTop))
    .toBeGreaterThan(0);
  await expect(page.locator("main .chapter:not([inert]) .caption")).toHaveText("Gabriel");
  await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:270,y:380}]});
  await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:200,y:381}]});
  await expect(page.locator("main .chapter[inert] .caption")).toHaveText("Paula");
  const card=page.locator("main .chapter:not([inert])");
  const held=await card.evaluate(el=>getComputedStyle(el).transform);
  expect(held).not.toBe("none");
  await page.waitForTimeout(150);
  expect(await card.evaluate(el=>getComputedStyle(el).transform)).toBe(held);
  await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:267,y:380}]});
  await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
  await expect(page.locator("main .chapter[inert]")).toHaveCount(0);
  await expect(card.locator(".caption")).toHaveText("Gabriel");
  await gesture(270, 380, -178, 2);
  await expect(page.locator("main .chapter:not([inert]) .caption")).toHaveText("Paula");
  await page.waitForFunction(
    () => !document.documentElement.matches(":active-view-transition"),
  );
  await gesture(74, 380, 180, 4);
  await expect(page.locator("main .chapter:not([inert]) .caption")).toHaveText("Gabriel");
  await page.waitForFunction(
    () => !document.documentElement.matches(":active-view-transition"),
  );
  await page.getByLabel("Cuprins").tap();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page
    .locator(".line")
    .filter({ hasText: /^VII ·/ })
    .tap();
  await page.locator(".foot .primary").tap();
  await expect(page.locator("main .chapter:not([inert])")).toHaveAttribute("data-leaf", "1");
  const sentence = await page.locator("main .text-left").first().textContent();
  await page.reload();
  await page.locator(".resume").tap();
  await expect(page.locator("main .text-left").first()).toHaveText(sentence!);
  await page.keyboard.press("ArrowLeft");
  await expect(page.locator("main .chapter:not([inert])")).toHaveAttribute("data-leaf", "0");
});

test("rapid Next taps show a single memory throughout", async ({page})=>{
  await page.setViewportSize({width:390,height:844});
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  await page.locator(".invite").tap();
  await page.getByText("Sari peste animație").tap();
  for(let i=0;i<3;i++){
    await page.locator(".foot .primary").tap();
    await expect(page.locator("main .chapter")).toHaveCount(1);
  }
  await expect(page.locator(".scene2 .clock")).toBeVisible();
});

test("the five chosen prints can be opened from their numbered pages on a phone", async ({ page }) => {
  test.skip(!hasAlbum);
  await page.setViewportSize({ width: 390, height: 844 });
  await openAlbum(page);
  await page.locator(".invite").tap();
  await page.getByLabel("Cuprins", { exact: true }).tap();
  await page.locator(".chapterIndex button").filter({ hasText: /^VII ·/ }).tap();

  const originals = [24, 22, 34, 25, 32];
  for (const [offset, original] of originals.entries()) {
    const print = page.getByRole("button", { name: "Mărește fotografia de la pagina " + (10 + offset) });
    await expect(print).toBeInViewport({ ratio: 1 });
    await print.tap();
    await expect(page.locator(".swipePhoto img")).toHaveAttribute("src", "/local/" + original + ".jpg");
    await page.getByLabel("Închide", { exact: true }).tap();
    if (offset < originals.length - 1) await page.locator(".foot .primary").tap();
  }
  await page.reload();
  await page.getByRole("button", { name: "Continuă de unde ai rămas, pagina 14" }).tap();
  await expect(page.locator(".marginPrint img")).toHaveAttribute("src", "/local/32.jpg");
});

test("letters can be read in sequence with their controls in reach", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/");
  await page.locator(".invite").tap();
  await page.getByRole("button", { name: "Începe povestea noastră" }).tap();
  await page.getByLabel("Cuprins", { exact: true }).tap();
  await page.locator(".chapterIndex button").filter({ hasText: /^VI ·/ }).tap();
  await page.locator(".letters button").last().tap();
  const next = page.getByRole("button", { name: "Scrisoarea următoare" });
  await expect(next).toBeInViewport({ ratio: 1 });
  await next.tap();
  await expect(page.locator(".letterBody h3")).toHaveText(defaults.letterTitles[6]);
  await expect(page.locator(".letterBody")).toHaveJSProperty("scrollTop", 0);
  await page.getByRole("button", { name: "Scrisoarea precedentă" }).tap();
  await expect(page.locator(".letterBody h3")).toHaveText(defaults.letterTitles[5]);
});

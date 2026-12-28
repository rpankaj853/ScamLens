import { test, expect } from "@playwright/test";
test("hero radar motion and layout", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("http://127.0.0.1:5178/");
  const face = page.locator(".radarFace");
  const transform = () =>
    face.evaluate((el) => getComputedStyle(el, "::after").transform);
  const initial = await transform();
  await expect.poll(transform).not.toBe(initial);
  const control = page.locator(".radar button");
  await control.click();
  await expect(control).toHaveAccessibleName("Resume radar animation");
  await expect
    .poll(() =>
      face.evaluate((el) => getComputedStyle(el, "::after").animationPlayState),
    )
    .toBe("paused");
  await control.click();
  await expect(control).toHaveAccessibleName("Pause radar animation");
  for (const width of [320, 390, 640, 731, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    for (const lang of ["en", "hi", "hinglish"]) {
      await page.locator("nav select").selectOption(lang);
      expect(
        await page.locator(".hero").evaluate((el) => {
          const rect = (s: string) =>
            el.querySelector(s)!.getBoundingClientRect();
          const r = rect(".radar"),
            p = rect("p");
          const range = document.createRange();
          range.selectNodeContents(el.querySelector("h1")!);
          return (
            range.getBoundingClientRect().right <= r.left &&
            (p.right <= r.left || p.top >= r.bottom)
          );
        }),
      ).toBeTruthy();
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(control).toBeHidden();
  expect(await transform()).toBe("none");
});

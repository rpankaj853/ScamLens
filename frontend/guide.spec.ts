import { test, expect } from "@playwright/test";
for (const width of [320, 390, 1280]) {
  test("message guide " + width, async ({ page }, testInfo) => {
    await page.setViewportSize({ width, height: width === 320 ? 568 : 850 });
    if (width === 320) await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("http://127.0.0.1:5178/");
    const message = page.locator("#message");
    const guide = page.locator("dialog.guide");
    const posts: string[] = [];
    page.on("request", (r) => {
      if (r.method() === "POST") posts.push(r.url());
    });
    await message.fill("Synthetic draft");
    for (const lang of ["en", "hi", "hinglish"]) {
      await page.locator("nav select").selectOption(lang);
      await page.locator("nav button").click();
      await expect(guide).toBeVisible();
      await expect(guide.locator("li")).toHaveCount(3);
      await expect(guide.locator("mark")).toBeVisible();
      await expect(guide.locator("details")).not.toHaveAttribute("open", "");
      const steps = guide.locator("li button");
      const next = guide.locator(".guideNext");
      for (let i = 0; i < 3; i++) {
        await expect(steps.nth(i)).toHaveAttribute("aria-current", "step");
        expect(
          await guide.evaluate((el) => el.scrollWidth <= el.clientWidth),
        ).toBeTruthy();
        if (i === 1 && width === 320)
          expect(
            await guide
              .locator(".guideExample")
              .evaluate((el) => getComputedStyle(el, "::after").animationName),
          ).toBe("none");
        if (lang === "en" && width !== 320)
          await guide.screenshot({
            path: testInfo.outputPath("interactive-" + width + "-" + i + ".png"),
            animations: "disabled",
          });
        if (i < 2) await next.click();
      }
      await expect(guide.locator(".sampleSource b")).toBeVisible();
      await guide.locator(".guideBack").click();
      await expect(steps.nth(1)).toHaveAttribute("aria-current", "step");
      await steps.nth(2).click();
      await guide.locator("summary").click();
      await expect(guide.locator("details")).toContainText("OpenAI");
      expect(
        await guide.evaluate((el) => el.scrollWidth <= el.clientWidth),
      ).toBeTruthy();
      await next.click();
      await expect(message).toBeFocused();
      await expect(message).toHaveValue("Synthetic draft");
    }
    expect(posts).toEqual([]);
  });
}

import { test, expect } from "@playwright/test";
for (const [width, lang] of [
  [320, "hi"],
  [375, "hinglish"],
  [1280, "en"],
] as const) {
  test("awareness practice " + lang, async ({ page }) => {
    const traffic: string[] = [];
    page.on("request", (r) => {
      if (
        r.method() === "POST" ||
        !r.url().startsWith("http://127.0.0.1:5178/")
      )
        traffic.push(r.url());
    });
    await page.goto("http://127.0.0.1:5178/");
    await page.setViewportSize({ width, height: 850 });
    await page.locator("nav select").selectOption(lang);
    await page.locator("#message").fill("keep my draft");
    await page.locator('nav a[href="#awareness"]').click();
    const options = page.locator(".options button");
    await options.first().click();
    await expect(page.locator(".retry")).toBeVisible();
    for (const [n, correct] of [1, 2, 0, 1, 2, 0].entries()) {
      await options.nth(correct).click();
      await expect(page.locator(".lessonAnswer")).toBeVisible();
      await expect(page.locator(".learn progress")).toHaveAttribute(
        "value",
        String(n + 1),
      );
      await expect(page.locator(".learnActions a")).toHaveAttribute(
        "href",
        /^https:/,
      );
      await expect(page.locator(".tryLesson")).toHaveCount(0);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
      ).toBe(width);
      if (n < 5) await page.locator(".learnActions button").click();
    }
    await expect(page.locator("#message")).toHaveValue("keep my draft");
    await page.locator("#message").fill("");
    await page.locator(".tryLesson").click();
    await expect(page.locator("#message")).toHaveValue(/APK/);
    expect(traffic).toEqual([]);
    await page.locator(".learnActions button").click();
    await expect(page.locator(".learn progress")).toHaveAttribute("value", "0");
  });
}

import { test, expect } from "@playwright/test";
for (const width of [320, 1280]) {
  test("site translation " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    const posts: string[] = [];
    page.on("request", (r) => {
      if (r.method() === "POST") posts.push(r.url());
    });
    await page.goto("http://127.0.0.1:5178/");
    const language = page.locator("nav select");
    await page.locator("#message").fill("Share your OTP");
    await page.locator(".recovery summary").click();
    await page.locator(".choices input").first().check();
    await page.locator(".recovery select").selectOption("2");
    await language.selectOption("hi");
    await expect(page.locator("html")).toHaveAttribute("lang", "hi");
    await expect(page.locator(".choices input").first()).toBeChecked();
    await expect(page.locator(".recovery")).toContainText("मैंने पैसे भेजे");
    await expect(page.locator("#message")).toHaveValue("Share your OTP");
    await expect(page.locator(".screenshot")).toContainText("स्क्रीनशॉट जोड़ें");
    await page.locator("nav button").click();
    await expect(page.locator("dialog")).toContainText("यह कैसे काम करता है");
    await page.keyboard.press("Escape");
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.locator(".primary").click();
    await expect(page.locator("#result")).toContainText("उच्च जोखिम");
    await language.selectOption("hinglish");
    await expect(page.locator("#result")).toContainText("Secret code maangne");
    await expect(page.locator("#result mark")).toHaveText("Share your OTP");
    expect(posts).toHaveLength(1);
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(width);
    await page.reload();
    await expect(language).toHaveValue("hinglish");
    await expect(page.locator("#message")).toHaveValue("");
  });
}

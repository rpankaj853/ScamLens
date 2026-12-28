import { test, expect } from "@playwright/test";
import { readFile } from "node:fs/promises";
for (const [language, label, width] of [
  ["en", "High risk", 1280],
  ["hi", "उच्च जोखिम", 320],
  ["hinglish", "High risk", 375],
] as const) {
  test("private report " + language, async ({ page }) => {
    const posts: string[] = [];
    page.on("request", (req) => {
      if (req.method() === "POST") posts.push(req.url());
    });
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "share", {
        value: async (data: ShareData) => {
          document.body.dataset.shared = JSON.stringify(data);
        },
      });
      Object.defineProperty(navigator, "clipboard", {
        value: {
          writeText: async (text: string) => {
            document.body.dataset.copied = text;
          },
        },
      });
    });
    await page.setViewportSize({ width, height: 800 });
    await page.goto("http://127.0.0.1:5178/");
    await page.locator("nav select").selectOption(language);
    await page
      .locator("#message")
      .fill(
        "UNMASKED_NAME: Share your OTP 123456 now. Visit https://demo.invalid/private?ref=XYZ",
      );
    await page.locator(".primary").click();
    await page.locator(".recovery summary").click();
    await page.locator(".choices input").first().check();
    await page.locator(".openReport").click();
    const modal = page.locator(".shareReport");
    await expect(modal).toBeVisible();
    await expect(modal.locator(".reportSheet")).toContainText(label);
    await expect(modal).not.toContainText(
      /UNMASKED_NAME|123456|demo.invalid|XYZ|1930/,
    );
    expect(await modal.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
    const buttons = modal.locator(".exportActions button");
    await buttons.nth(0).click();
    await buttons.nth(1).click();
    const [file] = await Promise.all([
      page.waitForEvent("download"),
      buttons.nth(2).click(),
    ]);
    expect(file.suggestedFilename()).toBe("ScamLens-" + language + ".txt");
    const body = await readFile(await file.path(), "utf8");
    expect(body).toContain(label);
    expect(body).not.toMatch(/UNMASKED_NAME|123456|demo.invalid|XYZ|1930/);
    expect(await page.locator("body").getAttribute("data-copied")).toBe(body);
    expect(
      JSON.parse((await page.locator("body").getAttribute("data-shared"))!),
    ).toEqual({ text: body });
    await page.emulateMedia({ media: "print" });
    await expect(page.locator("#root")).toBeHidden();
    await expect(modal.locator(".reportSheet")).toBeVisible();
    await expect(modal.locator(".exportActions")).toBeHidden();
    await page.emulateMedia({ media: "screen" });
    await page.keyboard.press("Escape");
    await expect(modal).toBeHidden();
    await expect(page.locator(".choices input").first()).toBeChecked();
    expect(posts).toHaveLength(1);
  });
}
